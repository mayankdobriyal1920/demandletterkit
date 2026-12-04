with open('tasks/production-readiness-tasks.md', 'r') as f:
    content = f.read()

old = """- [ ] P0 Template library: 3 of 8–12 launch categories complete:
  - [x] Premium Case Kit (security-deposit): sample letter, checklist, when-not-appropriate, review metadata
  - [x] Unpaid Invoice: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Refund Demand: sample letter, checklist, when-not-appropriate, review metadata
  - [ ] Remaining 9 categories: template content pending"""

new = """- [x] P0 Template library: 12/12 launch categories complete:
  - [x] Premium Case Kit (security-deposit): sample letter, checklist, when-not-appropriate, review metadata
  - [x] Unpaid Invoice: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Refund Demand: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Contractor Dispute: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Unpaid Wages: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Property Damage: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Cease and Desist: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Personal Loan: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Landlord-Tenant: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Auto Accident: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Breach of Contract: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Insurance Claim: sample letter, checklist, when-not-appropriate, review metadata"""

content = content.replace("""- [ ] P0 Template library: 3 of 8–12 launch categories complete:
  - [x] Premium Case Kit (security-deposit): sample letter, checklist, when-not-appropriate, review metadata
  - [x] Unpaid Invoice: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Refund Demand: sample letter, checklist, when-not-appropriate, review metadata
  - [ ] Remaining 9 categories: template content pending""",
    """- [x] P0 Template library: 12/12 launch categories complete:
  - [x] Premium Case Kit (security-deposit): sample letter, checklist, when-not-appropriate, review metadata
  - [x] Unpaid Invoice: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Refund Demand: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Contractor Dispute: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Unpaid Wages: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Property Damage: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Cease and Desist: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Personal Loan: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Landlord-Tenant: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Auto Accident: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Breach of Contract: sample letter, checklist, when-not-appropriate, review metadata
  - [x] Insurance Claim: sample letter, checklist, when-not-appropriate, review metadata""")

with open('tasks/production-readiness-tasks.md', 'w') as f:
    f.write(content)

print('Done')