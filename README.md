# Project Bloom - Full-Stack Project Management & Collaboration Tool

Project Bloom is a modern, responsive project management application designed for seamless team collaboration. It features a full-stack architecture with dynamic Kanban boards, role-based access control, and real-time-like updates.

## 🚀 Key Features

- **Authentication:** Secure Register/Login system with JWT, HTTP-Only cookies, and refresh token mechanism.
- **Project Management:** Create projects, invite members, and manage project-level permissions.
- **Board Architecture:** Create multiple boards within each project (e.g., Sprint 1, Marketing, Frontend).
- **Kanban Board:** Interactive drag-and-drop task movement across Todo, In Progress, and Done columns.
- **Task Management:** Complete tasks with Title, Description, Priority, Due Date, and Assigned User.
- **Collaboration:** Add comments to tasks and track full activity history (status changes, assignments).
- **Search & Filter:** Advanced task filtering by status, assignee, priority, and text search.

## 🛠️ Technology Stack

- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT.
- **Frontend:** React.js, Redux Toolkit, React Router, Tailwind CSS, Lucide icons, Shadcn UI.
- **Validation:** Zod (Backend & Frontend), React Hook Form.
- **Drag & Drop:** @hello-pangea/dnd.

## 🏃 Running the Project

### Prerequisites
- Node.js (v18+)
- MongoDB Atlas URI or local MongoDB instance

### 1. Backend Setup
1. Navigate to `backend/`
2. Install dependencies: `npm install`
3. Create a `.env` file based on the environment needs:
   ```env
   PORT=5000
   MONGODB_URI=your_mongodb_uri
   JWT_SECRET=your_jwt_secret
   JWT_EXPIRES_IN=1h
   COOKIE_SECRET=your_cookie_secret
   NODE_ENV=development
   ```
4. Start the server: `npm run dev`

### 2. Frontend Setup
1. Navigate to `project-bloom-main/`
2. Install dependencies: `npm install`
3. Start the development server: `npm run dev`
4. Open your browser at `http://localhost:5173`

## 📚 API Documentation
The API is documented using Swagger. Once the backend is running, visit:
`http://localhost:5000/api-docs`

## 📂 Project Structure
- `backend/src/`: Layered architecture (Controllers, Services, Repositories, Models).
- `project-bloom-main/src/`: Component-based React architecture with Redux slices for state management.
