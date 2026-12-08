import json

from app.pipeline import analyze

code = """def average(nums):
    total = 0
    for n in nums:
        total += n
    return total / len(nums)

print(average([]))"""
error = "ZeroDivisionError: division by zero"

result = analyze(code, error, "Python")
print(json.dumps(result, indent=2, ensure_ascii=False))