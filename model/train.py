import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.data import Dataset, DataLoader
import csv
import os
from .cnn_model import DNAComparatorCNN

def seq_to_tensor(seq, max_len=100):
    mapping = {'N':0, 'A':1, 'C':2, 'G':3, 'T':4}
    tensor = [mapping.get(c, 0) for c in seq.upper()]
    # Pad or truncate
    if len(tensor) > max_len:
        tensor = tensor[:max_len]
    else:
        tensor.extend([0] * (max_len - len(tensor)))
    return torch.tensor(tensor, dtype=torch.long)

class DNADataset(Dataset):
    def __init__(self, csv_file, max_len=100):
        self.data = []
        self.max_len = max_len
        with open(csv_file, 'r') as f:
            reader = csv.DictReader(f)
            for row in reader:
                self.data.append(row)
                
    def __len__(self):
        return len(self.data)
        
    def __getitem__(self, idx):
        row = self.data[idx]
        seq1 = seq_to_tensor(row["seq1"][:self.max_len], self.max_len)
        seq2 = seq_to_tensor(row["seq2"][:self.max_len], self.max_len)
        label = torch.tensor([float(row["label"])], dtype=torch.float32)
        return seq1, seq2, label

def train_model(data_file="data/dataset.csv", epochs=5, batch_size=32, save_path="model/weights.pth"):
    if not os.path.exists(data_file):
        print(f"Dataset {data_file} not found. Please generate it first.")
        return
        
    dataset = DNADataset(data_file, max_len=100)
    dataloader = DataLoader(dataset, batch_size=batch_size, shuffle=True)
    
    model = DNAComparatorCNN(max_len=100)
    criterion = nn.BCELoss()
    optimizer = optim.Adam(model.parameters(), lr=0.001)
    
    for epoch in range(epochs):
        model.train()
        total_loss = 0
        for seq1, seq2, labels in dataloader:
            optimizer.zero_grad()
            outputs = model(seq1, seq2)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()
            total_loss += loss.item()
            
        print(f"Epoch [{epoch+1}/{epochs}], Loss: {total_loss/len(dataloader):.4f}")
        
    os.makedirs(os.path.dirname(save_path), exist_ok=True)
    torch.save(model.state_dict(), save_path)
    print(f"Model saved to {save_path}")

if __name__ == "__main__":
    train_model(data_file="data/dataset.csv")
