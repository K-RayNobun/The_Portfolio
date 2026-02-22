import re

with open("extracted_source_code/scripts.txt", "r") as f:
    content = f.read()

images = re.findall(r'https://framerusercontent.com/[^\s"\'\)]+', content)
images = set(images)

for img in images:
    print(img)
