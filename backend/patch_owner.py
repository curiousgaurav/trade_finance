content = open('app/routes/documents.py', 'r').read()

old = """    result = []
    for doc in docs:
        doc_schema = DocumentSchema.from_orm(doc)
        is_verified = db.query(LedgerEntry).filter_by(document_id=doc.id, action=LedgerAction.VERIFIED).first()
        doc_schema.status = "Verified" if is_verified else "Pending"
        result.append(doc_schema)

    return result"""

new = """    result = []
    for doc in docs:
        doc_schema = DocumentSchema.from_orm(doc)
        is_verified = db.query(LedgerEntry).filter_by(document_id=doc.id, action=LedgerAction.VERIFIED).first()
        doc_schema.status = "Verified" if is_verified else "Pending"
        owner = db.query(User).filter_by(id=doc.owner_id).first()
        doc_schema.owner_name = owner.name if owner else None
        result.append(doc_schema)

    return result"""

if old in content:
    content = content.replace(old, new)
    open('app/routes/documents.py', 'w').write(content)
    print("PATCHED OK")
else:
    old2 = old.replace('\n', '\r\n')
    new2 = new.replace('\n', '\r\n')
    if old2 in content:
        content = content.replace(old2, new2)
        open('app/routes/documents.py', 'w').write(content)
        print("PATCHED OK (CRLF)")
    else:
        print("NOT FOUND")
        print(repr(content[content.find('result = []'):content.find('result = []')+400]))
