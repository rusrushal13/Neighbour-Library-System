import logging
from datetime import datetime, timedelta

import grpc

# Import proto modules as simply as possible
import library_pb2
import library_pb2_grpc

# Import models
from models.models import Book, Borrow, Member
from sqlalchemy.exc import SQLAlchemyError
from sqlalchemy.orm import Session

logger = logging.getLogger(__name__)


class LibraryService(library_pb2_grpc.LibraryServiceServicer):
    def __init__(self, db: Session):
        self.db = db

    def create_book(self, request, context):
        try:
            book = Book(
                title=request.title,
                author=request.author,
                isbn=request.isbn,
                published_year=request.published_year,
                total_copies=request.total_copies,
                available_copies=request.total_copies,
            )
            self.db.add(book)
            self.db.commit()
            self.db.refresh(book)
            logger.info(f"Added book: {book.title}")

            # Convert to proto timestamp
            created_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            created_at.FromDatetime(book.created_at)
            updated_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            updated_at.FromDatetime(book.updated_at)

            return library_pb2.Book(
                id=book.id,
                title=book.title,
                author=book.author,
                isbn=book.isbn,
                published_year=book.published_year,
                total_copies=book.total_copies,
                available_copies=book.available_copies,
                created_at=created_at,
                updated_at=updated_at,
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Could not save book to database")
            return library_pb2.Book()

    def update_book(self, request, context):
        try:
            book = self.db.query(Book).filter(Book.id == request.id).first()
            if not book:
                logger.warning(f"Book not found with ID: {request.id}")
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Book not found")
                return library_pb2.Book()

            # Update book fields
            book.title = request.title
            book.author = request.author
            book.isbn = request.isbn
            book.published_year = request.published_year

            # Handle total_copies update carefully
            if request.total_copies < book.total_copies - book.available_copies:
                context.set_code(grpc.StatusCode.INVALID_ARGUMENT)
                context.set_details(
                    "Cannot reduce total copies below the number of borrowed copies"
                )
                return library_pb2.Book()

            available_delta = request.total_copies - book.total_copies
            book.total_copies = request.total_copies
            book.available_copies += available_delta

            self.db.commit()
            self.db.refresh(book)

            logger.info(f"Updated book: {book.title}")

            # Convert to proto timestamp
            created_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            created_at.FromDatetime(book.created_at)
            updated_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            updated_at.FromDatetime(book.updated_at)

            return library_pb2.Book(
                id=book.id,
                title=book.title,
                author=book.author,
                isbn=book.isbn,
                published_year=book.published_year,
                total_copies=book.total_copies,
                available_copies=book.available_copies,
                created_at=created_at,
                updated_at=updated_at,
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.Book()

    def get_book(self, request, context):
        try:
            book = self.db.query(Book).filter(Book.id == request.id).first()
            if not book:
                logger.warning(f"Book not found with ID: {request.id}")
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Book not found")
                return library_pb2.Book()

            # Recalculate available copies to ensure accuracy
            self._recalculate_available_copies(book.id)

            logger.info(f"Retrieved book: {book.title}")

            # Convert to proto timestamp
            created_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            created_at.FromDatetime(book.created_at)
            updated_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            updated_at.FromDatetime(book.updated_at)

            return library_pb2.Book(
                id=book.id,
                title=book.title,
                author=book.author,
                isbn=book.isbn,
                published_year=book.published_year,
                total_copies=book.total_copies,
                available_copies=book.available_copies,
                created_at=created_at,
                updated_at=updated_at,
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.Book()

    def create_member(self, request, context):
        try:
            member = Member(
                name=request.name,
                email=request.email,
                phone=request.phone,
                address=request.address,
            )
            self.db.add(member)
            self.db.commit()
            self.db.refresh(member)

            logger.info(f"Added member: {member.name}")

            # Convert to proto timestamp
            membership_date = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            membership_date.FromDatetime(member.membership_date)
            created_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            created_at.FromDatetime(member.created_at)
            updated_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            updated_at.FromDatetime(member.updated_at)

            return library_pb2.Member(
                id=member.id,
                name=member.name,
                email=member.email,
                phone=member.phone,
                address=member.address,
                membership_date=membership_date,
                active=member.active,
                created_at=created_at,
                updated_at=updated_at,
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Could not save member to database")
            return library_pb2.Member()

    def update_member(self, request, context):
        try:
            member = self.db.query(Member).filter(Member.id == request.id).first()
            if not member:
                logger.warning(f"Member not found with ID: {request.id}")
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Member not found")
                return library_pb2.Member()

            # Update member fields
            member.name = request.name
            member.email = request.email
            member.phone = request.phone
            member.address = request.address

            self.db.commit()
            self.db.refresh(member)

            logger.info(f"Updated member: {member.name}")

            # Convert to proto timestamp
            membership_date = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            membership_date.FromDatetime(member.membership_date)
            created_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            created_at.FromDatetime(member.created_at)
            updated_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            updated_at.FromDatetime(member.updated_at)

            return library_pb2.Member(
                id=member.id,
                name=member.name,
                email=member.email,
                phone=member.phone,
                address=member.address,
                membership_date=membership_date,
                active=member.active,
                created_at=created_at,
                updated_at=updated_at,
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.Member()

    def get_member(self, request, context):
        try:
            member = self.db.query(Member).filter(Member.id == request.id).first()
            if not member:
                logger.warning(f"Member not found with ID: {request.id}")
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Member not found")
                return library_pb2.Member()

            logger.info(f"Retrieved member: {member.name}")

            # Convert to proto timestamp
            membership_date = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            membership_date.FromDatetime(member.membership_date)
            created_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            created_at.FromDatetime(member.created_at)
            updated_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            updated_at.FromDatetime(member.updated_at)

            return library_pb2.Member(
                id=member.id,
                name=member.name,
                email=member.email,
                phone=member.phone,
                address=member.address,
                membership_date=membership_date,
                active=member.active,
                created_at=created_at,
                updated_at=updated_at,
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.Member()

    def borrow_book(self, request, context):
        try:
            # Lock the book row for the duration of this transaction using SELECT FOR UPDATE
            book = (
                self.db.query(Book)
                .filter(Book.id == request.book_id)
                .with_for_update()
                .first()
            )
            if not book:
                logger.warning(f"Book not found with ID: {request.book_id}")
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Book not found")
                return library_pb2.Borrow()

            # Fetch member after locking book (no lock needed for member)
            member = (
                self.db.query(Member).filter(Member.id == request.member_id).first()
            )
            if not member:
                logger.warning(f"Member not found with ID: {request.member_id}")
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Member not found")
                self.db.rollback()  # Release the book lock
                return library_pb2.Borrow()

            # Before updating available_copies, log the current state
            logger.info(
                f"Borrowing book {book.id}: available_copies before change: {book.available_copies}"
            )

            if book.available_copies <= 0:
                logger.warning(f"Book {book.title} is not available")
                context.set_code(grpc.StatusCode.FAILED_PRECONDITION)
                context.set_details("Book not available")
                self.db.rollback()  # Release the book lock
                return library_pb2.Borrow()

            # Calculate due date (typically 14 days from borrow date)
            now = datetime.now()
            due_date = now + timedelta(days=14)

            # Create the borrow record
            borrow = Borrow(
                book_id=book.id, member_id=member.id, borrow_date=now, due_date=due_date
            )

            # Manually update available_copies
            logger.info(
                f"Borrowing book {book.id}: available_copies changing from {book.available_copies} to {book.available_copies - 1}"
            )
            book.available_copies -= 1

            self.db.add(borrow)
            self.db.commit()
            self.db.refresh(borrow)
            self.db.refresh(book)

            # Log final state after commit
            logger.info(
                f"Book {book.title} borrowed by {member.name}. Final available_copies: {book.available_copies}"
            )

            # Convert to proto timestamps
            borrow_date_proto = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            borrow_date_proto.FromDatetime(borrow.borrow_date)
            due_date_proto = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            due_date_proto.FromDatetime(borrow.due_date)
            created_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            created_at.FromDatetime(borrow.created_at)
            updated_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            updated_at.FromDatetime(borrow.updated_at)

            return library_pb2.Borrow(
                id=borrow.id,
                book_id=borrow.book_id,
                member_id=borrow.member_id,
                borrow_date=borrow_date_proto,
                due_date=due_date_proto,
                created_at=created_at,
                updated_at=updated_at,
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            self.db.rollback()  # Ensure we release any locks
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Could not process borrow request")
            return library_pb2.Borrow()

    def _recalculate_available_copies(self, book_id):
        """Helper method to recalculate available_copies based on active borrows"""
        try:
            book = self.db.query(Book).filter(Book.id == book_id).first()
            if not book:
                logger.error(f"Book with ID {book_id} not found during recalculation")
                return False

            # Count active borrows for this book
            active_borrows_count = (
                self.db.query(Borrow)
                .filter(Borrow.book_id == book_id, Borrow.return_date.is_(None))
                .count()
            )

            # Calculate correct available copies
            correct_available = book.total_copies - active_borrows_count

            if book.available_copies != correct_available:
                logger.warning(
                    f"Fixed available_copies discrepancy for book {book_id}: "
                    + f"was {book.available_copies}, should be {correct_available}"
                )
                book.available_copies = correct_available
                self.db.commit()
                self.db.refresh(book)

            return True
        except SQLAlchemyError as e:
            logger.error(f"Error during recalculation: {str(e)}")
            return False

    def return_book(self, request, context):
        try:
            # Lock the borrow record to prevent double returns
            borrow = (
                self.db.query(Borrow)
                .filter(Borrow.id == request.borrow_id, Borrow.return_date.is_(None))
                .with_for_update()
                .first()
            )

            if not borrow:
                logger.warning(
                    f"Active borrow record not found with ID: {request.borrow_id}"
                )
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Borrow record not found or already returned")
                return library_pb2.Borrow()

            # Lock the book record as well
            book = (
                self.db.query(Book)
                .filter(Book.id == borrow.book_id)
                .with_for_update()
                .first()
            )
            if not book:
                logger.error(
                    f"Book record not found for borrow ID: {request.borrow_id}"
                )
                self.db.rollback()  # Release borrow lock
                context.set_code(grpc.StatusCode.INTERNAL)
                context.set_details("Associated book record not found")
                return library_pb2.Borrow()

            # Log the current state before return
            logger.info(
                f"Returning book {book.id}: available_copies before change: {book.available_copies}"
            )

            # Mark the book as returned
            borrow.return_date = datetime.now()

            # Manually update available_copies
            logger.info(
                f"Returning book {book.id}: available_copies changing from {book.available_copies} to {book.available_copies + 1}"
            )
            book.available_copies += 1

            self.db.commit()
            self.db.refresh(borrow)
            self.db.refresh(book)

            logger.info(
                f"Book {book.title} successfully returned. Final available_copies: {book.available_copies}"
            )

            # Convert to proto timestamps
            borrow_date_proto = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            borrow_date_proto.FromDatetime(borrow.borrow_date)
            due_date_proto = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            due_date_proto.FromDatetime(borrow.due_date)
            return_date_proto = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            return_date_proto.FromDatetime(borrow.return_date)
            created_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            created_at.FromDatetime(borrow.created_at)
            updated_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            updated_at.FromDatetime(borrow.updated_at)

            return library_pb2.Borrow(
                id=borrow.id,
                book_id=borrow.book_id,
                member_id=borrow.member_id,
                borrow_date=borrow_date_proto,
                due_date=due_date_proto,
                return_date=return_date_proto,
                created_at=created_at,
                updated_at=updated_at,
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            self.db.rollback()  # Release any locks
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Could not process return request")
            return library_pb2.Borrow()

    def list_books(self, request, context):
        try:
            page = request.page
            page_size = request.page_size

            # Calculate offset
            offset = (page - 1) * page_size

            # Get total count
            total_count = self.db.query(Book).count()

            # Get paginated books
            books = self.db.query(Book).offset(offset).limit(page_size).all()

            # Convert to proto books
            proto_books = []
            for book in books:
                created_at = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                created_at.FromDatetime(book.created_at)
                updated_at = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                updated_at.FromDatetime(book.updated_at)

                proto_book = library_pb2.Book(
                    id=book.id,
                    title=book.title,
                    author=book.author,
                    isbn=book.isbn,
                    published_year=book.published_year,
                    total_copies=book.total_copies,
                    available_copies=book.available_copies,
                    created_at=created_at,
                    updated_at=updated_at,
                )
                proto_books.append(proto_book)

            logger.info(f"Listed {len(proto_books)} books")
            return library_pb2.ListBooksResponse(books=proto_books, total=total_count)
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.ListBooksResponse()

    def delete_book(self, request, context):
        try:
            book = self.db.query(Book).filter(Book.id == request.id).first()
            if not book:
                logger.warning(f"Book not found with ID: {request.id}")
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Book not found")
                return library_pb2.google_dot_protobuf_dot_empty__pb2.Empty()

            # Check if all copies are available
            if book.available_copies < book.total_copies:
                logger.warning(
                    f"Cannot delete book {book.id}: copies are currently borrowed"
                )
                context.set_code(grpc.StatusCode.FAILED_PRECONDITION)
                context.set_details(
                    "Cannot delete book: some copies are currently borrowed"
                )
                return library_pb2.google_dot_protobuf_dot_empty__pb2.Empty()

            # Delete the book
            self.db.delete(book)
            self.db.commit()

            logger.info(f"Deleted book: {book.title}")
            return library_pb2.google_dot_protobuf_dot_empty__pb2.Empty()
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.google_dot_protobuf_dot_empty__pb2.Empty()

    def list_members(self, request, context):
        try:
            page = request.page
            page_size = request.page_size

            # Calculate offset
            offset = (page - 1) * page_size

            # Get total count
            total_count = self.db.query(Member).count()

            # Get paginated members
            members = self.db.query(Member).offset(offset).limit(page_size).all()

            # Convert to proto members
            proto_members = []
            for member in members:
                membership_date = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                membership_date.FromDatetime(member.membership_date)
                created_at = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                created_at.FromDatetime(member.created_at)
                updated_at = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                updated_at.FromDatetime(member.updated_at)

                proto_member = library_pb2.Member(
                    id=member.id,
                    name=member.name,
                    email=member.email,
                    phone=member.phone,
                    address=member.address,
                    membership_date=membership_date,
                    active=member.active,
                    created_at=created_at,
                    updated_at=updated_at,
                )
                proto_members.append(proto_member)

            logger.info(f"Listed {len(proto_members)} members")
            return library_pb2.ListMembersResponse(
                members=proto_members, total=total_count
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.ListMembersResponse()

    def delete_member(self, request, context):
        try:
            member = self.db.query(Member).filter(Member.id == request.id).first()
            if not member:
                logger.warning(f"Member not found with ID: {request.id}")
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Member not found")
                return library_pb2.google_dot_protobuf_dot_empty__pb2.Empty()

            # Check if member has active borrows
            has_active_borrows = (
                self.db.query(Borrow)
                .filter(Borrow.member_id == member.id, Borrow.return_date.is_(None))
                .first()
                is not None
            )

            if has_active_borrows:
                logger.warning(f"Cannot delete member {member.id}: has active borrows")
                context.set_code(grpc.StatusCode.FAILED_PRECONDITION)
                context.set_details("Cannot delete member: has active borrows")
                return library_pb2.google_dot_protobuf_dot_empty__pb2.Empty()

            # Delete the member
            self.db.delete(member)
            self.db.commit()

            logger.info(f"Deleted member: {member.name}")
            return library_pb2.google_dot_protobuf_dot_empty__pb2.Empty()
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.google_dot_protobuf_dot_empty__pb2.Empty()

    def get_borrow(self, request, context):
        try:
            borrow = self.db.query(Borrow).filter(Borrow.id == request.id).first()
            if not borrow:
                logger.warning(f"Borrow record not found with ID: {request.id}")
                context.set_code(grpc.StatusCode.NOT_FOUND)
                context.set_details("Borrow record not found")
                return library_pb2.Borrow()

            # Convert to proto timestamps
            borrow_date_proto = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            borrow_date_proto.FromDatetime(borrow.borrow_date)
            due_date_proto = (
                library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            )
            due_date_proto.FromDatetime(borrow.due_date)
            created_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            created_at.FromDatetime(borrow.created_at)
            updated_at = library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
            updated_at.FromDatetime(borrow.updated_at)

            # Handle return date (may be None)
            return_date_proto = None
            if borrow.return_date:
                return_date_proto = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                return_date_proto.FromDatetime(borrow.return_date)

            logger.info(f"Retrieved borrow record: {borrow.id}")
            return library_pb2.Borrow(
                id=borrow.id,
                book_id=borrow.book_id,
                member_id=borrow.member_id,
                borrow_date=borrow_date_proto,
                due_date=due_date_proto,
                return_date=return_date_proto,
                created_at=created_at,
                updated_at=updated_at,
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.Borrow()

    def list_borrows(self, request, context):
        try:
            page = request.page
            page_size = request.page_size

            # Build query
            query = self.db.query(Borrow)

            # Apply filters
            if (
                request.member_id > 0
            ):  # Check if member_id is provided (assuming 0 is not a valid ID)
                query = query.filter(Borrow.member_id == request.member_id)
            if request.active_only:
                query = query.filter(Borrow.return_date.is_(None))

            # Calculate offset
            offset = (page - 1) * page_size

            # Get total count *after* filtering
            total_count = query.count()

            # Get paginated borrows
            borrows = (
                query.order_by(Borrow.borrow_date.desc())
                .offset(offset)
                .limit(page_size)
                .all()
            )

            # Convert to proto borrows
            proto_borrows = []
            for borrow in borrows:
                # Convert timestamps
                borrow_date_proto = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                borrow_date_proto.FromDatetime(borrow.borrow_date)
                due_date_proto = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                due_date_proto.FromDatetime(borrow.due_date)
                created_at = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                created_at.FromDatetime(borrow.created_at)
                updated_at = (
                    library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                )
                updated_at.FromDatetime(borrow.updated_at)

                # Handle return date (may be None)
                return_date_proto = None
                if borrow.return_date:
                    return_date_proto = (
                        library_pb2.google_dot_protobuf_dot_timestamp__pb2.Timestamp()
                    )
                    return_date_proto.FromDatetime(borrow.return_date)

                proto_borrow = library_pb2.Borrow(
                    id=borrow.id,
                    book_id=borrow.book_id,
                    member_id=borrow.member_id,
                    borrow_date=borrow_date_proto,
                    due_date=due_date_proto,
                    return_date=return_date_proto,
                    created_at=created_at,
                    updated_at=updated_at,
                )
                proto_borrows.append(proto_borrow)

            logger.info(f"Listed {len(proto_borrows)} borrow records")
            return library_pb2.ListBorrowsResponse(
                borrows=proto_borrows, total=total_count
            )
        except SQLAlchemyError as e:
            logger.error(f"Database error: {str(e)}")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Database error occurred")
            return library_pb2.ListBorrowsResponse()
