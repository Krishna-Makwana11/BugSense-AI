from rag.retriever import search_similar

tests = [
    ("Python", "nums = [1, 2, 3]\nprint(nums[5])", "IndexError: list index out of range"),
    ("JavaScript", "const user = null;\nconsole.log(user.name);", "TypeError: Cannot read properties of null (reading 'name')"),
    ("Java", "String s = null;\nSystem.out.println(s.length());", "Exception in thread \"main\" java.lang.NullPointerException"),
]

for lang, code, err in tests:
    print("\n=====", lang, "=====")
    res = search_similar(code, err, lang, k=2)
    for r in res:
        print(f"  sim={r['similarity']}  type={r['bug_type']}  |  {r['root_cause'][:90]}")