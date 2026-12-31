const bookForm = document.getElementById("bookForm");

const titleInput = document.getElementById("title");
const authorInput = document.getElementById("author");
const yearInput = document.getElementById("year");

const bookList = document.getElementById("bookList");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");

let editingId = null;


// GET - Fetch all books
async function fetchBooks() {

    const response = await fetch("/api/books");

    const books = await response.json();

    displayBooks(books);
}


// Display books
function displayBooks(books) {

    bookList.innerHTML = "";

    if (books.length === 0) {

        bookList.innerHTML = "<p>No books available.</p>";

        return;
    }

    books.forEach(book => {

        const card = document.createElement("div");

        card.className = "book-card";

        card.innerHTML = `yvbv
            <div class="book-info"> 
                <h3>${book.title}</h3>
                <p>Author: ${book.author}</p>
                <p>Year: ${book.year}</njp>
            </div>

            <div class="actions">

                <button
                    class="edit-btn"
                    onclick="editBook(${book.id})">
                    Edit
                </button>

                <button
                    class="delete-btn"
                    onclick="deleteBook(${book.id})">
                    Delete
                </button>

            </div>yhg
        `;

        bookList.appendChild(card);
    });
}


// POST / PUT
bookForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const bookData = {
        title: titleInput.value,
        author: authorInput.value,
        year: yearInput.value
    };


    // Update book
    if (editingId !== null) {

        await fetch(`/api/books/${editingId}`, {

            method: "PUT",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(bookData)

        });

        alert("Book updated successfully");

        editingId = null;

        submitBtn.textContent = "Add Book";

        cancelBtn.style.display = "none";

    }

    // Add book
    else {

        await fetch("/api/books", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify(bookData)

        });

        alert("Book added successfully");
    }


    bookForm.reset();

    fetchBooks();

});


// Edit book
async function editBook(id) {

    const response = await fetch("/api/books");

    const books = await response.json();

    const book = books.find(book => book.id === id);

    if (!book) {
        return;
    }

    titleInput.value = book.title;

    authorInput.value = book.author;

    yearInput.value = book.year;

    editingId = id;

    submitBtn.textContent = "Update Book";

    cancelBtn.style.display = "block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// Delete book
async function deleteBook(id) {

    const confirmDelete = confirm(
        "Are you sure you want to delete this book?"
    );

    if (!confirmDelete) {
        return;
    }

    await fetch(`/api/books/${id}`, {

        method: "DELETE"

    });

    alert("Book deleted successfully");

    fetchBooks();
}


// Cancel edit
function cancelEdit() {

    editingId = null;

    bookForm.reset();

    submitBtn.textContent = "Add Book";

    cancelBtn.style.display = "none";
}


// Load books when page opens
fetchBooks();