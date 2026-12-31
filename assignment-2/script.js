 
const bookList = document.getElementById("bookList");
const bookForm = document.getElementById("bookForm");

const titleInput = document.getElementById("title");
const authorInput = document.getElementById("author");
const categoryInput = document.getElementById("category");
const yearInput = document.getElementById("year");
const bookIdInput = document.getElementById("bookId");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const searchInput = document.getElementById("searchInput");

let allBooks = [];

// GET - Fetch all books
async function fetchBooks() {
    try {
        const response = await fetch("/api/books");
        allBooks = await response.json();

        displayBooks(allBooks);
        updateStats();

    } catch (error) {
        bookList.innerHTML =
            '<p class="empty-message">Unable to load books.</p>';
    }
}

// Display books
function displayBooks(books) {
    bookList.innerHTML = "";

    if (books.length === 0) {
        bookList.innerHTML =
            '<p class="empty-message">No books found in your library.</p>';
        return;
    }

    books.forEach(book => {
        const card = document.createElement("div");
        card.className = "book-card";

        const icon = document.createElement("div");
        icon.className = "book-icon";
        icon.textContent = "📖";

        const heading = document.createElement("h3");
        heading.textContent = book.title;

        const author = document.createElement("p");
        author.textContent = "Author: " + book.author;

        const category = document.createElement("span");
        category.className = "category";
        category.textContent = book.category;

        const year = document.createElement("p");
        year.textContent = "Published: " + book.year;

        const buttons = document.createElement("div");
        buttons.className = "card-buttons";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit";
        editButton.addEventListener("click", () => editBook(book.id));

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", () => deleteBook(book.id));

        buttons.append(editButton, deleteButton);
        card.append(icon, heading, author, category, year, buttons);

        bookList.appendChild(card);
    });
}

// Update dashboard statistics
function updateStats() {
    document.getElementById("totalBooks").textContent = allBooks.length;

    const authors = new Set(allBooks.map(b => b.author.toLowerCase()));
    const categories = new Set(allBooks.map(b => b.category.toLowerCase()));

    document.getElementById("totalAuthors").textContent = authors.size;
    document.getElementById("totalCategories").textContent = categories.size;
}

// POST - Add or PUT - Update book
bookForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const bookData = {
        title: titleInput.value.trim(),
        author: authorInput.value.trim(),
        category: categoryInput.value.trim(),
        year: Number(yearInput.value)
    };

    if (
        !bookData.title ||
        !bookData.author ||
        !bookData.category ||
        !Number.isInteger(bookData.year) ||
        bookData.year < 1 ||
        bookData.year > new Date().getFullYear()
    ) {
        alert("Please enter valid book details.");
        return;
    }

    const id = bookIdInput.value;

    const url = id ? `/api/books/${id}` : "/api/books";
    const method = id ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method: method,
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(bookData)
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message || "Something went wrong");
            return;
        }

        alert(result.message);
        bookForm.reset();
        resetForm();
        fetchBooks();

    } catch (error) {
        alert("Unable to connect to the server.");
    }
});

// Edit book
function editBook(id) {
    const book = allBooks.find(b => b.id === id);

    if (!book) return;

    bookIdInput.value = book.id;
    titleInput.value = book.title;
    authorInput.value = book.author;
    categoryInput.value = book.category;
    yearInput.value = book.year;

    document.getElementById("formHeading").textContent = "Update Book Details";
    submitBtn.textContent = "Update Book";
    cancelBtn.hidden = false;

    document.getElementById("add-book").scrollIntoView({
        behavior: "smooth"
    });
}

// DELETE - Delete book
async function deleteBook(id) {
    if (!confirm("Are you sure you want to delete this book?")) {
        return;
    }

    try {
        const response = await fetch(`/api/books/${id}`, {
            method: "DELETE"
        });

        const result = await response.json();

        if (!response.ok) {
            alert(result.message);
            return;
        }

        alert(result.message);
        fetchBooks();

    } catch (error) {
        alert("Unable to delete book.");
    }
}

// Reset form
function resetForm() {
    bookIdInput.value = "";
    document.getElementById("formHeading").textContent = "Add a New Book";
    submitBtn.textContent = "Add Book";
    cancelBtn.hidden = true;
}

cancelBtn.addEventListener("click", () => {
    bookForm.reset();
    resetForm();
});

// Search books
searchInput.addEventListener("input", () => {
    const query = searchInput.value.toLowerCase();

    const filteredBooks = allBooks.filter(book =>
        book.title.toLowerCase().includes(query) ||
        book.author.toLowerCase().includes(query) ||
        book.category.toLowerCase().includes(query)
    );

    displayBooks(filteredBooks);
});

// Initial load
fetchBooks();
