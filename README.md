# GenAlign — CNN-Guided DNA Sequence Alignment Tool

A full-stack web application for DNA sequence alignment that combines the classic
**Needleman-Wunsch** global alignment algorithm with a **PyTorch 1D CNN** for
similarity-guided scoring.

---

## Project Structure

```
GenAlign/
├── backend/          # FastAPI backend + alignment engine
│   ├── main.py
│   ├── alignment.py
│   └── requirements.txt
├── model/            # PyTorch CNN model + training/inference
│   ├── cnn_model.py
│   ├── train.py
│   └── inference.py
├── data/             # Synthetic dataset generator
│   └── generate_dataset.py
└── frontend/         # Vite + React + Tailwind CSS frontend
    └── src/
        ├── pages/    # Home, Input, Visualization, Dashboard
        └── context/  # Shared alignment state
```

---

## Setup Instructions

### Prerequisites
- Python 3.9+
- Node.js 18+
- pip and npm

---

### Step 1 — Generate Dataset

```bash
cd u:\DAA\GenAlign
python -m data.generate_dataset
```
This creates `data/dataset.csv` with 2000 labeled sequence pairs.

---

### Step 2 — Train the CNN Model

```bash
cd u:\DAA\GenAlign
python -m model.train
```
Trains for 5 epochs and saves weights to `model/weights.pth`.

> **Note**: You can skip training. The backend gracefully falls back to an
> uninitialized model if `weights.pth` is not found.

---

### Step 3 — Start the Backend

```bash
cd u:\DAA\GenAlign
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
```

API will be available at: `http://localhost:8000`  
Interactive docs: `http://localhost:8000/docs`

---

### Step 4 — Start the Frontend

```bash
cd u:\DAA\GenAlign\frontend
npm install
npm run dev
```

Frontend will be available at: `http://localhost:5173`

---

## API Endpoints

| Method | Endpoint      | Description                          |
|--------|---------------|--------------------------------------|
| POST   | `/align`      | Align two sequences (optional CNN)   |
| POST   | `/cnn-score`  | Get CNN similarity score only        |
| POST   | `/compare`    | Run both Normal and CNN alignments   |

### Example Request Body

```json
{
  "seq1": "ATGCGATCGATCGATCGAT",
  "seq2": "ATGCGATCGATCAAACGAT",
  "use_cnn": true
}
```

---

## Scoring

| Event    | Score |
|----------|-------|
| Match    | +1    |
| Mismatch | -1    |
| Gap      | -2    |

When CNN is enabled:
- `match += CNN_score × 0.5`
- `mismatch += CNN_score × 0.2`

---

## Features

- ✅ Global Needleman-Wunsch alignment
- ✅ PyTorch 1D CNN similarity scoring
- ✅ Color-coded alignment view (green=match, red=mismatch, dash=gap)
- ✅ Scoring matrix heatmap
- ✅ Dot plot visualization
- ✅ Normal vs CNN comparison dashboard
- ✅ Execution time metrics
- ✅ FASTA file upload support
- ✅ Download alignment results
- ✅ Dark / Light mode toggle
- ✅ Responsive design
