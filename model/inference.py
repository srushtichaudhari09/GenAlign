import torch
import os
from .cnn_model import DNAComparatorCNN

def seq_to_tensor(seq, max_len=100):
    mapping = {'N':0, 'A':1, 'C':2, 'G':3, 'T':4}
    tensor = [mapping.get(c, 0) for c in seq.upper()]
    if len(tensor) > max_len:
        tensor = tensor[:max_len]
    else:
        tensor.extend([0] * (max_len - len(tensor)))
    return torch.tensor(tensor, dtype=torch.long).unsqueeze(0) # Add batch dim

# Global model instance
model = None

def load_model(weights_path="model/weights.pth", max_len=100):
    global model
    model = DNAComparatorCNN(max_len=max_len)
    
    # Try multiple possible paths to accommodate different current working directories
    possible_paths = [
        weights_path,
        os.path.join(os.path.dirname(__file__), 'weights.pth')
    ]
    
    loaded = False
    for path in possible_paths:
        if os.path.exists(path):
            model.load_state_dict(torch.load(path, map_location=torch.device('cpu')))
            model.eval()
            loaded = True
            break
            
    if not loaded:
        print("Warning: Model weights not found. Using uninitialized CNN.")
        model.eval()

def get_cnn_similarity(seq1, seq2, max_len=100):
    global model
    if model is None:
        load_model(max_len=max_len)
        
    with torch.no_grad():
        t1 = seq_to_tensor(seq1, max_len)
        t2 = seq_to_tensor(seq2, max_len)
        output = model(t1, t2)
        return output.item()
