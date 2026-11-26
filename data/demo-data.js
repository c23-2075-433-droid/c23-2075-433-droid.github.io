/* Fictional sample data for the portfolio demonstrations.
   Nothing here comes from the original systems: company, departments, people,
   documents, findings and assets are all invented. */
window.DEMO_DATA = {
  dms: {
    levels: ["Level 1", "Level 2", "Level 3A · Governance head", "Level 3B · Information security", "Level 4 · Process owner"],
    documents: [
      { id: "d1", title: "Remote Work Guidelines", dept: "Human Resources", type: "Guideline", cls: "Public", code: "SMP-HR-GDL-001", rev: 1, published: "2026-03-02", approved: 5, status: "Published" },
      { id: "d2", title: "Visitor Access Procedure", dept: "Administration", type: "Procedure", cls: "Internal", code: "SMP-ADM-PRO-004", rev: 2, published: "2026-01-19", approved: 5, status: "Published" },
      { id: "d3", title: "Vendor Onboarding Checklist", dept: "Finance", type: "Form", cls: "Internal", code: "SMP-FIN-FRM-002", rev: 0, published: "", approved: 1, status: "Pending" },
      { id: "d4", title: "Backup Schedule Standard", dept: "Information Technology", type: "Standard", cls: "Restricted", code: "SMP-IT-STD-010", rev: 3, published: "", approved: 2, status: "Pending" },
      { id: "d5", title: "Expense Reimbursement Form", dept: "Finance", type: "Form", cls: "Internal", code: "SMP-FIN-FRM-005", rev: 1, published: "2025-11-10", approved: 5, status: "Published" },
      { id: "d6", title: "Meeting Minutes Template", dept: "Operations", type: "Template", cls: "Public", code: "SMP-OPS-TPL-001", rev: 0, published: "2026-05-06", approved: 5, status: "Published" },
      { id: "d7", title: "Data Retention Guideline", dept: "Information Technology", type: "Guideline", cls: "Confidential", code: "SMP-IT-GDL-003", rev: 0, published: "", approved: 0, status: "Pending" },
      { id: "d8", title: "Leave Request Form", dept: "Human Resources", type: "Form", cls: "Internal", code: "SMP-HR-FRM-002", rev: 0, published: "2024-08-12", approved: 5, status: "Archived" }
    ]
  },

  audit: {
    cycle: "Sample audit cycle 2026",
    cars: [
      { id: "CAR-01", dept: "Human Resources", clause: "7.2 Competence", rating: "Minor", status: "Open", finding: "Training records for two new hires were not filed within the agreed period." },
      { id: "CAR-02", dept: "Administration", clause: "7.5.3 Control of documented information", rating: "Minor", status: "Responded", finding: "An outdated version of the visitor form was still in use at reception." },
      { id: "CAR-03", dept: "Finance", clause: "9.1 Monitoring and measurement", rating: "Major", status: "Open", finding: "The quarterly monitoring report was prepared but not reviewed by management." },
      { id: "CAR-04", dept: "Operations", clause: "10.2 Corrective action", rating: "Minor", status: "Closed", finding: "A corrective action from the previous audit had no target completion date." },
      { id: "CAR-05", dept: "Information Technology", clause: "8.1 Operational planning and control", rating: "Minor", status: "Responded", finding: "One entry in the change log was missing the approver's name." },
      { id: "CAR-06", dept: "Human Resources", clause: "7.3 Awareness", rating: "Minor", status: "Closed", finding: "Two staff members could not locate the current policy library." },
      { id: "CAR-07", dept: "Operations", clause: "6.2 Objectives and planning", rating: "Major", status: "Open", finding: "Department objectives for the year had not been set or communicated." },
      { id: "CAR-08", dept: "Finance", clause: "7.5.2 Creating and updating", rating: "Minor", status: "Closed", finding: "A procedure was updated without changing its revision number." }
    ],
    sampleResponse: {
      rootCause: "The checklist used by the team did not include this step.",
      correction: "The missing item was completed and filed.",
      action: "The checklist was updated and the team was briefed."
    }
  },

  risk: {
    assets: [
      { id: "A-01", name: "Payroll spreadsheet", type: "Information", dept: "Finance", vuln: "Shared with more people than needed", control: "Folder permissions reviewed yearly", likelihood: 3, impact: 5, treatment: "Mitigate" },
      { id: "A-02", name: "Office laptops", type: "Hardware", dept: "Operations", vuln: "Devices taken off-site", control: "Asset tags and sign-out log", likelihood: 3, impact: 3, treatment: "Mitigate" },
      { id: "A-03", name: "Support mailbox", type: "Software", dept: "Operations", vuln: "Single person manages access", control: "Backup administrator named", likelihood: 2, impact: 3, treatment: "Accept" },
      { id: "A-04", name: "Document scanner", type: "Hardware", dept: "Administration", vuln: "Scans saved to a local folder", control: "Weekly folder clean-up", likelihood: 2, impact: 2, treatment: "Accept" },
      { id: "A-05", name: "Accounting software", type: "Software", dept: "Finance", vuln: "Vendor support ends next year", control: "Upgrade planned", likelihood: 4, impact: 4, treatment: "Transfer" },
      { id: "A-06", name: "Onboarding process", type: "Business process", dept: "Human Resources", vuln: "Steps depend on one coordinator", control: "Written checklist", likelihood: 3, impact: 2, treatment: "Mitigate" },
      { id: "A-07", name: "Backup drive", type: "Hardware", dept: "Information Technology", vuln: "Stored in the same room as the server", control: "Monthly restore test", likelihood: 2, impact: 5, treatment: "Mitigate" },
      { id: "A-08", name: "Company website", type: "Software", dept: "Operations", vuln: "Plugins updated manually", control: "Update reminder each month", likelihood: 4, impact: 3, treatment: "Mitigate" }
    ]
  },

  attendance: {
    members: ["Alex", "Bea", "Carlo", "Dana", "Eli", "Faye"],
    months: [
      { key: "2026-07", label: "July 2026" },
      { key: "2026-08", label: "August 2026" },
      { key: "2026-09", label: "September 2026" },
      { key: "2026-10", label: "October 2026" }
    ],
    exampleTarget: 95
  },

  followup: {
    timing: {
      Low:      { first: 7, second: 14, escalate: 21 },
      Medium:   { first: 3, second: 7,  escalate: 14 },
      High:     { first: 2, second: 5,  escalate: 7 },
      Critical: { first: 1, second: 2,  escalate: 3 }
    }
  },

  portal: {
    systems: ["DMS", "AuditFlow", "ABRA"],
    roles: {
      "No access": "Tab hidden; the system can't be opened.",
      "User": "Read and write access.",
      "Admin": "Full access."
    },
    users: [
      { id: "u1", name: "Sample User One", dept: "Finance", access: { DMS: "User", AuditFlow: "User", ABRA: "No access" } },
      { id: "u2", name: "Sample User Two", dept: "Information Technology", access: { DMS: "User", AuditFlow: "No access", ABRA: "User" } },
      { id: "u3", name: "Sample Admin", dept: "Governance", access: { DMS: "Admin", AuditFlow: "Admin", ABRA: "Admin" } }
    ]
  }
};
