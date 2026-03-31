import torch
import torch.nn as nn
import torch.nn.functional as F

class DNAComparatorCNN(nn.Module):
    def __init__(self, vocab_size=6, embedding_dim=16, max_len=100):
        super(DNAComparatorCNN, self).__init__()
        
        # Mapping: A:1, C:2, G:3, T:4, N (pad):0
        self.embedding = nn.Embedding(vocab_size, embedding_dim, padding_idx=0)
        
        # 1D Conv over sequences
        self.conv1 = nn.Conv1d(in_channels=embedding_dim, out_channels=32, kernel_size=5, padding=2)
        self.conv2 = nn.Conv1d(in_channels=32, out_channels=64, kernel_size=3, padding=1)
        
        self.pool = nn.MaxPool1d(2)
        
        # Fully connected (max_len / 4 because two max pools of 2)
        feat_len = max_len // 4
        self.fc1 = nn.Linear(64 * feat_len * 2, 128) # *2 for seq1 and seq2 concat
        self.fc2 = nn.Linear(128, 1) # Output score 0-1
        
    def forward_one(self, seq):
        x = self.embedding(seq) # (batch, seq_len, embed_dim)
        x = x.permute(0, 2, 1)  # (batch, embed_dim, seq_len)
        
        x = self.pool(F.relu(self.conv1(x)))
        x = self.pool(F.relu(self.conv2(x)))
        
        # Flatten
        x = x.view(x.size(0), -1)
        return x

    def forward(self, seq1, seq2):
        feat1 = self.forward_one(seq1)
        feat2 = self.forward_one(seq2)
        
        # Concatenate features
        combined = torch.cat((feat1, feat2), dim=1)
        
        x = F.relu(self.fc1(combined))
        x = torch.sigmoid(self.fc2(x))
        return x
