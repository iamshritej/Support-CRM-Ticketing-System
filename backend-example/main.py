"""
FastAPI Backend for Support CRM System
======================================

This is a complete FastAPI backend that you can deploy separately.
To use this:

1. Create a new folder for your backend
2. Copy this file as main.py
3. Create requirements.txt with: fastapi, uvicorn, sqlite3
4. Deploy to Railway.app or Render.com

Installation:
    pip install fastapi uvicorn python-multipart

Running locally:
    uvicorn main:app --reload

Deploy to Railway:
    1. Push to GitHub
    2. Connect to Railway
    3. Railway auto-detects Python
"""

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
import sqlite3
import uuid

# Initialize FastAPI app
app = FastAPI(
    title="Support CRM API",
    description="Customer Support Ticketing System API",
    version="1.0.0"
)

# CORS middleware - allow all origins for development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Database setup
DATABASE = "support_crm.db"

def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    cursor = conn.cursor()
    
    # Create tickets table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS tickets (
            id TEXT PRIMARY KEY,
            ticket_id TEXT UNIQUE NOT NULL,
            customer_name TEXT NOT NULL,
            customer_email TEXT NOT NULL,
            subject TEXT NOT NULL,
            description TEXT NOT NULL,
            status TEXT DEFAULT 'Open',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    """)
    
    # Create notes table
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS notes (
            id TEXT PRIMARY KEY,
            ticket_id TEXT NOT NULL,
            note_text TEXT NOT NULL,
            created_at TEXT NOT NULL,
            FOREIGN KEY (ticket_id) REFERENCES tickets (ticket_id)
        )
    """)
    
    # Create counter table for ticket IDs
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS counter (
            id INTEGER PRIMARY KEY,
            value INTEGER DEFAULT 0
        )
    """)
    
    # Initialize counter if not exists
    cursor.execute("INSERT OR IGNORE INTO counter (id, value) VALUES (1, 0)")
    
    conn.commit()
    conn.close()

# Initialize database on startup
@app.on_event("startup")
def startup():
    init_db()

# Pydantic models
class CreateTicketRequest(BaseModel):
    customer_name: str
    customer_email: EmailStr
    subject: str
    description: str

class UpdateTicketRequest(BaseModel):
    status: Optional[str] = None
    note: Optional[str] = None

class TicketResponse(BaseModel):
    id: str
    ticket_id: str
    customer_name: str
    customer_email: str
    subject: str
    description: str
    status: str
    created_at: str
    updated_at: str

class NoteResponse(BaseModel):
    id: str
    ticket_id: str
    note_text: str
    created_at: str

class TicketDetailResponse(BaseModel):
    ticket: TicketResponse
    notes: List[NoteResponse]

# Helper functions
def get_next_ticket_id():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE counter SET value = value + 1 WHERE id = 1")
    cursor.execute("SELECT value FROM counter WHERE id = 1")
    counter = cursor.fetchone()["value"]
    conn.commit()
    conn.close()
    return f"TKT-{str(counter).zfill(4)}"

# API Endpoints

@app.get("/")
def root():
    return {"message": "Support CRM API is running", "version": "1.0.0"}

@app.post("/api/tickets")
def create_ticket(ticket: CreateTicketRequest):
    """Create a new support ticket"""
    conn = get_db()
    cursor = conn.cursor()
    
    ticket_id = get_next_ticket_id()
    now = datetime.utcnow().isoformat() + "Z"
    id = str(uuid.uuid4())
    
    cursor.execute("""
        INSERT INTO tickets (id, ticket_id, customer_name, customer_email, subject, description, status, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, 'Open', ?, ?)
    """, (id, ticket_id, ticket.customer_name, ticket.customer_email, ticket.subject, ticket.description, now, now))
    
    conn.commit()
    conn.close()
    
    return {"ticket_id": ticket_id, "created_at": now}

@app.get("/api/tickets")
def get_tickets(
    status: Optional[str] = Query(None, description="Filter by status: Open, In Progress, Closed"),
    search: Optional[str] = Query(None, description="Search term")
):
    """Get all tickets with optional filtering"""
    conn = get_db()
    cursor = conn.cursor()
    
    query = "SELECT * FROM tickets WHERE 1=1"
    params = []
    
    if status:
        query += " AND status = ?"
        params.append(status)
    
    if search:
        query += """ AND (
            ticket_id LIKE ? OR 
            customer_name LIKE ? OR 
            customer_email LIKE ? OR 
            subject LIKE ? OR 
            description LIKE ?
        )"""
        search_term = f"%{search}%"
        params.extend([search_term] * 5)
    
    query += " ORDER BY created_at DESC"
    
    cursor.execute(query, params)
    tickets = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    
    return tickets

@app.get("/api/tickets/{ticket_id}")
def get_ticket(ticket_id: str):
    """Get a single ticket with its notes"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Get ticket
    cursor.execute("SELECT * FROM tickets WHERE ticket_id = ?", (ticket_id,))
    ticket_row = cursor.fetchone()
    
    if not ticket_row:
        conn.close()
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    ticket = dict(ticket_row)
    
    # Get notes
    cursor.execute("SELECT * FROM notes WHERE ticket_id = ? ORDER BY created_at DESC", (ticket_id,))
    notes = [dict(row) for row in cursor.fetchall()]
    
    conn.close()
    
    return {"ticket": ticket, "notes": notes}

@app.put("/api/tickets/{ticket_id}")
def update_ticket(ticket_id: str, update: UpdateTicketRequest):
    """Update ticket status and/or add a note"""
    conn = get_db()
    cursor = conn.cursor()
    
    # Check if ticket exists
    cursor.execute("SELECT * FROM tickets WHERE ticket_id = ?", (ticket_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Ticket not found")
    
    now = datetime.utcnow().isoformat() + "Z"
    
    # Update status if provided
    if update.status:
        if update.status not in ["Open", "In Progress", "Closed"]:
            conn.close()
            raise HTTPException(status_code=400, detail="Invalid status. Must be: Open, In Progress, or Closed")
        
        cursor.execute("""
            UPDATE tickets SET status = ?, updated_at = ? WHERE ticket_id = ?
        """, (update.status, now, ticket_id))
    
    # Add note if provided
    if update.note:
        note_id = str(uuid.uuid4())
        cursor.execute("""
            INSERT INTO notes (id, ticket_id, note_text, created_at)
            VALUES (?, ?, ?, ?)
        """, (note_id, ticket_id, update.note, now))
    
    conn.commit()
    conn.close()
    
    return {"success": True, "updated_at": now}

@app.get("/api/stats")
def get_stats():
    """Get dashboard statistics"""
    conn = get_db()
    cursor = conn.cursor()
    
    cursor.execute("SELECT COUNT(*) as count FROM tickets")
    total = cursor.fetchone()["count"]
    
    cursor.execute("SELECT COUNT(*) as count FROM tickets WHERE status = 'Open'")
    open_count = cursor.fetchone()["count"]
    
    cursor.execute("SELECT COUNT(*) as count FROM tickets WHERE status = 'In Progress'")
    in_progress = cursor.fetchone()["count"]
    
    cursor.execute("SELECT COUNT(*) as count FROM tickets WHERE status = 'Closed'")
    closed = cursor.fetchone()["count"]
    
    conn.close()
    
    return {
        "total": total,
        "open": open_count,
        "inProgress": in_progress,
        "closed": closed
    }

# Health check endpoint
@app.get("/health")
def health_check():
    return {"status": "healthy"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
