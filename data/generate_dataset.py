import random
import csv
import os

def generate_random_sequence(length):
    return ''.join(random.choices(['A', 'C', 'G', 'T'], k=length))

def mutate_sequence(seq, mutation_rate=0.1):
    seq_list = list(seq)
    for i in range(len(seq_list)):
        if random.random() < mutation_rate:
            if random.random() < 0.5:
                # Sub
                seq_list[i] = random.choice(['A', 'C', 'G', 'T'])
            else:
                # Indel (delete or insert)
                if random.random() < 0.5:
                    seq_list[i] = ''
                else:
                    seq_list.insert(i, random.choice(['A', 'C', 'G', 'T']))
    return ''.join(seq_list)

def generate_dataset(num_pairs=1000, max_len=100, output_file="data/dataset.csv"):
    data = []
    # Similar pairs (label 1)
    for _ in range(num_pairs // 2):
        length = random.randint(50, max_len)
        seq1 = generate_random_sequence(length)
        seq2 = mutate_sequence(seq1, mutation_rate=0.1)
        # Pad or trim to max_len exactly for the simple CNN
        seq1 = seq1[:max_len].ljust(max_len, 'N')
        seq2 = seq2[:max_len].ljust(max_len, 'N')
        data.append({
            "seq1": seq1,
            "seq2": seq2,
            "label": 1.0
        })
        
    # Dissimilar pairs (label 0)
    for _ in range(num_pairs // 2):
        l1 = random.randint(50, max_len)
        l2 = random.randint(50, max_len)
        seq1 = generate_random_sequence(l1)[:max_len].ljust(max_len, 'N')
        seq2 = generate_random_sequence(l2)[:max_len].ljust(max_len, 'N')
        data.append({
            "seq1": seq1,
            "seq2": seq2,
            "label": 0.0
        })
        
    random.shuffle(data)
    
    os.makedirs(os.path.dirname(output_file), exist_ok=True)
    with open(output_file, 'w', newline='') as f:
        writer = csv.DictWriter(f, fieldnames=["seq1", "seq2", "label"])
        writer.writeheader()
        writer.writerows(data)
    print(f"Generated {num_pairs} pairs -> {output_file}")

if __name__ == "__main__":
    generate_dataset(num_pairs=2000, max_len=100)
