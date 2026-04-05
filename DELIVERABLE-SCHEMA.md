# Project Management - NoSQL Schema (MongoDB)

This document visualizes the data relationships and schema definitions for the Project Bloom platform.

## 📊 Database Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ Project : owns
    User ||--o{ Member : part_of
    Project ||--o{ Board : contains
    Board ||--o{ Task : contains
    Task ||--o{ Comment : has
    User ||--o{ Comment : authors
    User ||--o{ Activity : performs

    User {
        ObjectId _id
        String name
        String email
        String password
        String avatar
        Date createdAt
    }

    Project {
        ObjectId _id
        String name
        String description
        String color
        ObjectId owner "Ref: User"
        Array members "Ref: User[]" 
        Date createdAt
    }

    Board {
        ObjectId _id
        String name
        ObjectId projectId "Ref: Project"
        ObjectId createdBy "Ref: User"
        Date createdAt
    }

    Task {
        ObjectId _id
        String title
        String description
        Enum status "todo, in-progress, done"
        Enum priority "low, medium, high"
        ObjectId boardId "Ref: Board"
        ObjectId assignee "Ref: User"
        Date dueDate
        Date createdAt
    }

    Comment {
        ObjectId _id
        String text
        ObjectId taskId "Ref: Task"
        ObjectId authorId "Ref: User"
        Date createdAt
    }

    Activity {
        ObjectId _id
        String action "TASK_CREATED, STATUS_CHANGED..."
        ObjectId userId "Ref: User"
        ObjectId entityId "Ref: Task/Project/Board"
        String entityType
        Object details
        Date createdAt
    }
```

## 📝 Schema Highlights

- **Soft Data Deletion:** We use explicit delete operations in our repositories, ensuring referential integrity by cleaning up child documents where necessary (e.g., deleting a Board cleans up Task documents).
- **Indexing:** High-performance indices are enabled on `email` (unique), `projectId`, `boardId`, and `assignee` to ensure rapid lookups.
- **Reference Management:** We use Mongoose `populate` to resolve object references during read operations, balancing between normalized storage and efficient retrieval.
- **Timestamping:** Every document automatically tracks `createdAt` and `updatedAt` for auditing and activity tracking purposes.
