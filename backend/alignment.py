import numpy as np

def needleman_wunsch(seq1: str, seq2: str, match_score=1.0, mismatch_score=-1.0, gap_penalty=-2.0):
    """
    Performs Needleman-Wunsch global alignment.
    Returns: aligned_seq1, aligned_seq2, final_score, score_matrix
    """
    n = len(seq1)
    m = len(seq2)
    
    # Initialize score matrix and traceback matrix
    score_matrix = np.zeros((n + 1, m + 1))
    
    # Traceback: 0 for Diagonal (Match/Mismatch), 1 for Up (Gap in seq2), 2 for Left (Gap in seq1)
    traceback = np.zeros((n + 1, m + 1), dtype=int)
    
    # Base cases
    for i in range(1, n + 1):
        score_matrix[i][0] = i * gap_penalty
        traceback[i][0] = 1 # Up
        
    for j in range(1, m + 1):
        score_matrix[0][j] = j * gap_penalty
        traceback[0][j] = 2 # Left
        
    # Fill the matrices
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            if seq1[i-1] == seq2[j-1]:
                diagonal_score = score_matrix[i-1][j-1] + match_score
            else:
                diagonal_score = score_matrix[i-1][j-1] + mismatch_score
                
            up_score = score_matrix[i-1][j] + gap_penalty
            left_score = score_matrix[i][j-1] + gap_penalty
            
            best_score = max(diagonal_score, up_score, left_score)
            score_matrix[i][j] = best_score
            
            if best_score == diagonal_score:
                traceback[i][j] = 0
            elif best_score == up_score:
                traceback[i][j] = 1
            else:
                traceback[i][j] = 2
                
    # Reconstruct the alignment
    aligned_seq1 = []
    aligned_seq2 = []
    i, j = n, m
    
    while i > 0 or j > 0:
        if i > 0 and j > 0 and traceback[i][j] == 0:
            aligned_seq1.append(seq1[i-1])
            aligned_seq2.append(seq2[j-1])
            i -= 1
            j -= 1
        elif i > 0 and traceback[i][j] == 1:
            aligned_seq1.append(seq1[i-1])
            aligned_seq2.append('-')
            i -= 1
        else:
            aligned_seq1.append('-')
            aligned_seq2.append(seq2[j-1])
            j -= 1
            
    aligned_seq1.reverse()
    aligned_seq2.reverse()
    
    final_score = score_matrix[n][m]
    
    return ''.join(aligned_seq1), ''.join(aligned_seq2), float(final_score), score_matrix.tolist()

def perform_alignment(seq1: str, seq2: str, cnn_score: float = None):
    """
    Wrapper for alignment that optionally uses CNN score to slightly modify matching criteria.
    """
    match = 1.0
    mismatch = -1.0
    gap = -2.0
    
    if cnn_score is not None:
        # Slightly modify match/mismatch scores based on CNN's confidence of similarity
        # If highly similar, boost match score slightly and reduce mismatch penalty slightly
        match += (cnn_score * 0.5) 
        mismatch += (cnn_score * 0.2)
        
    return needleman_wunsch(seq1, seq2, match, mismatch, gap)
