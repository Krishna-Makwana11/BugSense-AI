from rag.retriever import search_similar

code = """def average(nums):
    total = 0
    for n in nums:
        total += n
    return total / len(nums)

print(average([]))"""
error = "ZeroDivisionError: division by zero"

for i, r in enumerate(search_similar(code, error, "Python", k=3), 1):
    print(f"\n#{i}  similarity={r['similarity']}  type={r['bug_type']}")
    print("Root cause:", r["root_cause"])