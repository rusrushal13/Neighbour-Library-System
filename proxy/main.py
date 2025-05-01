import os
from datetime import datetime
from typing import Any, Dict, List, Optional

import grpc
import library_pb2
import library_pb2_grpc
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from google.protobuf.timestamp_pb2 import Timestamp
from pydantic import BaseModel

# Initialize FastAPI app
app = FastAPI(title="Library Service API")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Get gRPC server address from environment
GRPC_SERVER = os.getenv("GRPC_SERVER", "localhost:50051")


# Models for request/response
class BookBase(BaseModel):
    title: str
    author: str
    isbn: str
    published_year: int
    total_copies: int


class BookResponse(BookBase):
    id: int
    available_copies: int
    created_at: datetime
    updated_at: datetime


class BookUpdate(BaseModel):
    title: Optional[str] = None
    author: Optional[str] = None
    isbn: Optional[str] = None
    published_year: Optional[int] = None
    total_copies: Optional[int] = None


class MemberBase(BaseModel):
    name: str
    email: str
    phone: Optional[str] = None
    address: Optional[str] = None


class MemberResponse(MemberBase):
    id: int
    membership_date: datetime
    active: bool
    created_at: datetime
    updated_at: datetime


class MemberUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    address: Optional[str] = None


class BorrowBase(BaseModel):
    book_id: int
    member_id: int
    due_date: datetime


class BorrowResponse(BaseModel):
    id: int
    book_id: int
    member_id: int
    borrow_date: datetime
    due_date: datetime
    return_date: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime


# gRPC client factory
def get_grpc_client():
    channel = grpc.insecure_channel(GRPC_SERVER)
    return library_pb2_grpc.LibraryServiceStub(channel)


# API endpoints for Books
@app.post("/books/", response_model=BookResponse)
async def create_book(book: BookBase):
    client = get_grpc_client()
    try:
        response = client.create_book(
            library_pb2.CreateBookRequest(
                title=book.title,
                author=book.author,
                isbn=book.isbn,
                published_year=book.published_year,
                total_copies=book.total_copies,
            )
        )
        return {
            "id": response.id,
            "title": response.title,
            "author": response.author,
            "isbn": response.isbn,
            "published_year": response.published_year,
            "total_copies": response.total_copies,
            "available_copies": response.available_copies,
            "created_at": response.created_at.ToDatetime(),
            "updated_at": response.updated_at.ToDatetime(),
        }
    except grpc.RpcError as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/books/{book_id}", response_model=BookResponse)
async def get_book(book_id: int):
    client = get_grpc_client()
    try:
        response = client.get_book(library_pb2.GetBookRequest(id=book_id))
        return {
            "id": response.id,
            "title": response.title,
            "author": response.author,
            "isbn": response.isbn,
            "published_year": response.published_year,
            "total_copies": response.total_copies,
            "available_copies": response.available_copies,
            "created_at": response.created_at.ToDatetime(),
            "updated_at": response.updated_at.ToDatetime(),
        }
    except grpc.RpcError as e:
        status_code = e.code()  # Get the status code
        if status_code == grpc.StatusCode.NOT_FOUND:
            raise HTTPException(status_code=404, detail="Book not found")
        elif status_code == grpc.StatusCode.PERMISSION_DENIED:
            raise HTTPException(status_code=403, detail="Permission denied")
        elif status_code == grpc.StatusCode.UNAUTHENTICATED:
            raise HTTPException(status_code=401, detail="Authentication required")
        else:
            raise HTTPException(status_code=500, detail="Internal server error")


@app.get("/books/", response_model=List[BookResponse])
async def list_books(page: int = 1, page_size: int = 10):
    client = get_grpc_client()
    try:
        response = client.list_books(
            library_pb2.ListBooksRequest(page=page, page_size=page_size)
        )
        return [
            {
                "id": book.id,
                "title": book.title,
                "author": book.author,
                "isbn": book.isbn,
                "published_year": book.published_year,
                "total_copies": book.total_copies,
                "available_copies": book.available_copies,
                "created_at": book.created_at.ToDatetime(),
                "updated_at": book.updated_at.ToDatetime(),
            }
            for book in response.books
        ]
    except grpc.RpcError as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/books/{book_id}", response_model=BookResponse)
async def update_book(book_id: int, book: BookUpdate):
    client = get_grpc_client()
    try:
        # Fetch existing book data first to handle partial updates
        existing_book = client.get_book(library_pb2.GetBookRequest(id=book_id))

        update_data: Dict[str, Any] = {"id": book_id}
        if book.title is not None:
            update_data["title"] = book.title
        else:
            update_data["title"] = existing_book.title  # Keep existing if not provided
        if book.author is not None:
            update_data["author"] = book.author
        else:
            update_data["author"] = existing_book.author
        if book.isbn is not None:
            update_data["isbn"] = book.isbn
        else:
            update_data["isbn"] = existing_book.isbn
        if book.published_year is not None:
            update_data["published_year"] = book.published_year
        else:
            update_data["published_year"] = existing_book.published_year
        if book.total_copies is not None:
            update_data["total_copies"] = book.total_copies
        else:
            update_data["total_copies"] = existing_book.total_copies

        response = client.update_book(library_pb2.UpdateBookRequest(**update_data))
        return {
            "id": response.id,
            "title": response.title,
            "author": response.author,
            "isbn": response.isbn,
            "published_year": response.published_year,
            "total_copies": response.total_copies,
            "available_copies": response.available_copies,
            "created_at": response.created_at.ToDatetime(),
            "updated_at": response.updated_at.ToDatetime(),
        }
    except grpc.RpcError as e:
        if e.code() == grpc.StatusCode.NOT_FOUND:
            raise HTTPException(status_code=404, detail="Book not found")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/books/{book_id}", status_code=204)
async def delete_book(book_id: int):
    client = get_grpc_client()
    try:
        client.delete_book(library_pb2.GetBookRequest(id=book_id))
        return None  # No content response for successful deletion
    except grpc.RpcError as e:
        if e.code() == grpc.StatusCode.NOT_FOUND:
            raise HTTPException(status_code=404, detail="Book not found")
        raise HTTPException(status_code=500, detail=str(e))


# API endpoints for Members
@app.post("/members/", response_model=MemberResponse)
async def create_member(member: MemberBase):
    client = get_grpc_client()
    try:
        response = client.create_member(
            library_pb2.CreateMemberRequest(
                name=member.name,
                email=member.email,
                phone=member.phone,
                address=member.address,
            )
        )
        return {
            "id": response.id,
            "name": response.name,
            "email": response.email,
            "phone": response.phone,
            "address": response.address,
            "membership_date": response.membership_date.ToDatetime(),
            "active": response.active,
            "created_at": response.created_at.ToDatetime(),
            "updated_at": response.updated_at.ToDatetime(),
        }
    except grpc.RpcError as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/members/{member_id}", response_model=MemberResponse)
async def get_member(member_id: int):
    client = get_grpc_client()
    try:
        response = client.get_member(library_pb2.GetMemberRequest(id=member_id))
        return {
            "id": response.id,
            "name": response.name,
            "email": response.email,
            "phone": response.phone,
            "address": response.address,
            "membership_date": response.membership_date.ToDatetime(),
            "active": response.active,
            "created_at": response.created_at.ToDatetime(),
            "updated_at": response.updated_at.ToDatetime(),
        }
    except grpc.RpcError as e:
        if e.code() == grpc.StatusCode.NOT_FOUND:
            raise HTTPException(status_code=404, detail="Member not found")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/members/", response_model=List[MemberResponse])
async def list_members(page: int = 1, page_size: int = 10):
    client = get_grpc_client()
    try:
        response = client.list_members(
            library_pb2.ListMembersRequest(page=page, page_size=page_size)
        )
        return [
            {
                "id": member.id,
                "name": member.name,
                "email": member.email,
                "phone": member.phone,
                "address": member.address,
                "membership_date": member.membership_date.ToDatetime(),
                "active": member.active,
                "created_at": member.created_at.ToDatetime(),
                "updated_at": member.updated_at.ToDatetime(),
            }
            for member in response.members
        ]
    except grpc.RpcError as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put("/members/{member_id}", response_model=MemberResponse)
async def update_member(member_id: int, member: MemberUpdate):
    client = get_grpc_client()
    try:
        # Fetch existing member data first to handle partial updates
        existing_member = client.get_member(library_pb2.GetMemberRequest(id=member_id))

        update_data: Dict[str, Any] = {"id": member_id}
        if member.name is not None:
            update_data["name"] = member.name
        else:
            update_data["name"] = existing_member.name
        if member.email is not None:
            update_data["email"] = member.email
        else:
            update_data["email"] = existing_member.email
        if member.phone is not None:
            update_data["phone"] = member.phone
        else:
            update_data["phone"] = existing_member.phone
        if member.address is not None:
            update_data["address"] = member.address
        else:
            update_data["address"] = existing_member.address

        response = client.update_member(library_pb2.UpdateMemberRequest(**update_data))
        return {
            "id": response.id,
            "name": response.name,
            "email": response.email,
            "phone": response.phone,
            "address": response.address,
            "membership_date": response.membership_date.ToDatetime(),
            "active": response.active,
            "created_at": response.created_at.ToDatetime(),
            "updated_at": response.updated_at.ToDatetime(),
        }
    except grpc.RpcError as e:
        if e.code() == grpc.StatusCode.NOT_FOUND:
            raise HTTPException(status_code=404, detail="Member not found")
        raise HTTPException(status_code=500, detail=str(e))


@app.delete("/members/{member_id}", status_code=204)
async def delete_member(member_id: int):
    client = get_grpc_client()
    try:
        client.delete_member(library_pb2.GetMemberRequest(id=member_id))
        return None  # No content response for successful deletion
    except grpc.RpcError as e:
        if e.code() == grpc.StatusCode.NOT_FOUND:
            raise HTTPException(status_code=404, detail="Member not found")
        raise HTTPException(status_code=500, detail=str(e))


# API endpoints for Borrows
@app.post("/borrows/", response_model=BorrowResponse)
async def borrow_book(borrow: BorrowBase):
    client = get_grpc_client()
    try:
        ts = Timestamp()
        ts.FromDatetime(borrow.due_date)
        response = client.borrow_book(
            library_pb2.BorrowBookRequest(
                book_id=borrow.book_id, member_id=borrow.member_id, due_date=ts
            )
        )
        return {
            "id": response.id,
            "book_id": response.book_id,
            "member_id": response.member_id,
            "borrow_date": response.borrow_date.ToDatetime(),
            "due_date": response.due_date.ToDatetime(),
            "return_date": (
                response.return_date.ToDatetime()
                if response.HasField("return_date")
                else None
            ),
            "created_at": response.created_at.ToDatetime(),
            "updated_at": response.updated_at.ToDatetime(),
        }
    except grpc.RpcError as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/borrows/{borrow_id}/return", response_model=BorrowResponse)
async def return_book(borrow_id: int):
    client = get_grpc_client()
    try:
        response = client.return_book(
            library_pb2.ReturnBookRequest(borrow_id=borrow_id)
        )
        return {
            "id": response.id,
            "book_id": response.book_id,
            "member_id": response.member_id,
            "borrow_date": response.borrow_date.ToDatetime(),
            "due_date": response.due_date.ToDatetime(),
            "return_date": (
                response.return_date.ToDatetime()
                if response.HasField("return_date")
                else None
            ),
            "created_at": response.created_at.ToDatetime(),
            "updated_at": response.updated_at.ToDatetime(),
        }
    except grpc.RpcError as e:
        if e.code() == grpc.StatusCode.NOT_FOUND:
            raise HTTPException(status_code=404, detail="Borrow record not found")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/borrows/{borrow_id}", response_model=BorrowResponse)
async def get_borrow(borrow_id: int):
    client = get_grpc_client()
    try:
        response = client.get_borrow(library_pb2.GetBorrowRequest(id=borrow_id))
        return {
            "id": response.id,
            "book_id": response.book_id,
            "member_id": response.member_id,
            "borrow_date": response.borrow_date.ToDatetime(),
            "due_date": response.due_date.ToDatetime(),
            "return_date": (
                response.return_date.ToDatetime()
                if response.HasField("return_date")
                else None
            ),
            "created_at": response.created_at.ToDatetime(),
            "updated_at": response.updated_at.ToDatetime(),
        }
    except grpc.RpcError as e:
        if e.code() == grpc.StatusCode.NOT_FOUND:
            raise HTTPException(status_code=404, detail="Borrow record not found")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/borrows/", response_model=List[BorrowResponse])
async def list_borrows(
    page: int = 1,
    page_size: int = 10,
    member_id: Optional[int] = None,
    active_only: bool = False,
):
    client = get_grpc_client()
    try:
        response = client.list_borrows(
            library_pb2.ListBorrowsRequest(
                page=page,
                page_size=page_size,
                member_id=member_id if member_id else 0,
                active_only=active_only,
            )
        )
        return [
            {
                "id": borrow.id,
                "book_id": borrow.book_id,
                "member_id": borrow.member_id,
                "borrow_date": borrow.borrow_date.ToDatetime(),
                "due_date": borrow.due_date.ToDatetime(),
                "return_date": (
                    borrow.return_date.ToDatetime()
                    if borrow.HasField("return_date")
                    else None
                ),
                "created_at": borrow.created_at.ToDatetime(),
                "updated_at": borrow.updated_at.ToDatetime(),
            }
            for borrow in response.borrows
        ]
    except grpc.RpcError as e:
        raise HTTPException(status_code=500, detail=str(e))
