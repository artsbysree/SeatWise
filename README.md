# SeatWise (MERN)
Needs Node 20+ and MongoDB (local or Atlas).

    cd backend && npm install && cp .env.example .env   # edit .env
    npm run seed      # WARNING: wipes this database, then adds demo data
    npm run dev
    # second terminal
    cd frontend && npm install && npm run dev            # http://localhost:5173

Demo logins: admin/admin123, officer/officer123, student CSD001/CSD001.

Demo: Exams → pick all 3 subjects and both halls → Create → Allocate seats → click two seats to swap → Publish → log out → search CSD001.

## API
POST /api/login, /api/logout; GET /api/me
GET, POST /api/{students,subjects,halls}; DELETE .../:id
GET, POST /api/exams; DELETE /api/exams/:id; POST /api/exams/:id/{allocate,swap,publish}
GET /api/me/exams, /api/lookup/:roll, /api/stats
