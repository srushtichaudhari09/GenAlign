from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import time
from .alignment import perform_alignment
import sys
import os
from Bio.Blast import NCBIWWW
from Bio.Blast import NCBIXML

# Add parent directory to sys.path to allow imports from model/
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from model.inference import get_cnn_similarity

from .database import engine, get_db
from .models import Base, User
from .auth import get_password_hash, verify_password, create_access_token
from sqlalchemy.orm import Session
from fastapi import Depends, HTTPException, status
import logging

app = FastAPI(title="GenAlign API")

# Initialize DB
Base.metadata.create_all(bind=engine)

class SignupRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

# Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def startup_event():
    # Create demo user if it doesn't exist
    db = next(get_db())
    demo_email = "demo@example.com"
    demo_user = db.query(User).filter(User.email == demo_email).first()
    if not demo_user:
        hashed_pwd = get_password_hash("demo1234")
        new_user = User(name="Demo User", email=demo_email, hashed_password=hashed_pwd)
        db.add(new_user)
        db.commit()
    db.close()

class AlignmentRequest(BaseModel):
    seq1: str
    seq2: str
    use_cnn: bool = False

class BlastRequest(BaseModel):
    sequence: str

@app.get("/")
def read_root():
    return {"message": "GenAlign Backend is running."}

@app.post("/align")
def align_sequences(req: AlignmentRequest):
    seq1 = req.seq1.upper()
    seq2 = req.seq2.upper()
    
    start_time = time.time()
    
    cnn_score = None
    if req.use_cnn:
        try:
            cnn_score = get_cnn_similarity(seq1, seq2)
        except Exception as e:
            # Fallback if model not trained
            cnn_score = 0.5

    aligned_seq1, aligned_seq2, final_score, score_matrix = perform_alignment(seq1, seq2, cnn_score)
    exec_time = (time.time() - start_time) * 1000  # ms
    
    return {
        "aligned_seq1": aligned_seq1,
        "aligned_seq2": aligned_seq2,
        "final_score": final_score,
        "score_matrix": score_matrix,
        "cnn_score": cnn_score,
        "execution_time_ms": exec_time
    }

@app.post("/blast")
def run_blast(req: BlastRequest):
    seq = req.sequence.upper()
    try:
        # We query the 'nt' database using 'blastn'
        result_handle = NCBIWWW.qblast("blastn", "nt", seq, hitlist_size=3)
        blast_record = NCBIXML.read(result_handle)
        
        top_matches = []
        for alignment in blast_record.alignments[:3]:
            for hsp in alignment.hsps:
                # Calculate identity percentage
                identity = (hsp.identities / hsp.align_length) * 100
                top_matches.append({
                    "title": alignment.title,
                    "score": hsp.score,
                    "e_value": hsp.expect,
                    "identity": round(identity, 2)
                })
                break # Just take the high-scoring segment pair for this alignment
        return {"matches": top_matches[:3]}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/cnn-score")
def cnn_score_only(req: AlignmentRequest):
    seq1 = req.seq1.upper()
    seq2 = req.seq2.upper()
    score = get_cnn_similarity(seq1, seq2)
    return {"cnn_similarity": score}

@app.post("/compare")
def compare_alignments(req: AlignmentRequest):
    seq1 = req.seq1.upper()
    seq2 = req.seq2.upper()
    
    # 1. Normal
    start_t = time.time()
    n_a1, n_a2, n_score, n_mat = perform_alignment(seq1, seq2, None)
    n_time = (time.time() - start_t) * 1000
    
    # 2. CNN
    start_t_cnn = time.time()
    try:
        cnn_score = get_cnn_similarity(seq1, seq2)
    except Exception:
        cnn_score = 0.5
    c_a1, c_a2, c_score, c_mat = perform_alignment(seq1, seq2, cnn_score)
    c_time = (time.time() - start_t_cnn) * 1000
    
    return {
        "normal": {
            "score": n_score,
            "exec_time_ms": n_time,
            "aligned_seq1": n_a1,
            "aligned_seq2": n_a2
        },
        "cnn": {
            "similarity": cnn_score,
            "score": c_score,
            "exec_time_ms": c_time,
            "aligned_seq1": c_a1,
            "aligned_seq2": c_a2
        }
    }

@app.post("/signup")
def signup(req: SignupRequest, db: Session = Depends(get_db)):
    # Check if user exists
    user = db.query(User).filter(User.email == req.email).first()
    if user:
        raise HTTPException(status_code=400, detail="User already exists")
    
    # Hash password
    hashed_pwd = get_password_hash(req.password)
    new_user = User(name=req.name, email=req.email, hashed_password=hashed_pwd)
    
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    # Create token
    access_token = create_access_token(data={"sub": new_user.email, "name": new_user.name})
    return {"access_token": access_token, "token_type": "bearer", "user": {"name": new_user.name, "email": new_user.email}}

@app.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    
    access_token = create_access_token(data={"sub": user.email, "name": user.name})
    return {"access_token": access_token, "token_type": "bearer", "user": {"name": user.name, "email": user.email}}
