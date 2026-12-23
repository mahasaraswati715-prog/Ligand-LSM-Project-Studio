
const { test } = require('node:test');
const assert = require('node:assert/strict');

// Run against a dedicated configured test database
// and running API only. Creates unique test accounts.

const base =
    process.env.TEST_API || 'http://localhost:5000/api';

// COMMON API REQUEST FUNCTION
async function call(path, method = 'GET', body, token) {
    const response = await fetch(base + path, {
        method,

        headers: {
            'Content-Type': 'application/json',

            ...(token
                ? { Authorization: 'Bearer ' + token }
                : {})
        },

        body:
            body === undefined
                ? undefined
                : JSON.stringify(body)
    });

    return {
        status: response.status,
        data: await response.json()
    };
}

// MAIN BOOKING INTEGRATION TEST
test(
    'Booking, access control, release, snapshots and concurrent conflicts',
    {
        skip:
            process.env.RUN_API_TESTS !== 'true'
                ? 'Set RUN_API_TESTS=true against a fresh configured test database'
                : false
    },

    async () => {

        // 1. CHECK API HEALTH
        const health = await call('/health');

        assert.equal(health.data.localAuth, true);

        // 2. ADMIN LOGIN
        const login = await call(
            '/auth/login',
            'POST',
            {
                email: process.env.TEST_ADMIN_EMAIL,
                password: process.env.TEST_ADMIN_PASSWORD
            }
        );

        assert.equal(login.status, 200);

        const admin = login.data.token;

        // 3. CREATE STUDENT AND ASSIGN BATCH
        async function create(batchId) {

            const registration = await call(
                '/auth/register',
                'POST',
                {
                    name: 'Test student',
                    email: `test-${crypto.randomUUID()}@example.test`,
                    password: crypto.randomUUID() + 'Aa1!'
                }
            );

            assert.equal(registration.status, 201);

            const assignment = await call(
                '/admin/students/' + registration.data.user.studentId,
                'PATCH',
                { batchId },
                admin
            );

            assert.equal(assignment.status, 200);

            return registration.data.token;
        }

        // Create three test students
        const a = await create(process.env.TEST_BATCH_A);
        const b = await create(process.env.TEST_BATCH_A);
        const c = await create(process.env.TEST_BATCH_B);

        // 4. TEST ACCESS CONTROL
        assert.equal(
            (await call('/admin/projects', 'GET', undefined, a)).status,
            403
        );

        assert.equal(
            (await call('/student/projects')).status,
            401
        );

        // 5. GET PROJECT CATALOGUES
        const ca = (
            await call('/student/projects', 'GET', undefined, a)
        ).data;

        const cb = (
            await call('/student/projects', 'GET', undefined, b)
        ).data;

        const cc = (
            await call('/student/projects', 'GET', undefined, c)
        ).data;

        // Students in the same batch share a title set
        assert.equal(ca.titleSetId, cb.titleSetId);

        // Different batches have different title sets
        assert.notEqual(ca.titleSetId, cc.titleSetId);

        // 6. FIND A PROJECT AVAILABLE IN BOTH BATCHES
        const first = ca.projects.find(
            project =>
                project.availability === 'Available' &&
                cc.projects.some(
                    other =>
                        other.masterProjectId === project.masterProjectId &&
                        other.availability === 'Available'
                )
        );

        assert.ok(first, 'Use a fresh test database.');

        // Find another available project
        const second = ca.projects.find(
            project =>
                project.availability === 'Available' &&
                project.masterProjectId !== first.masterProjectId
        );

        assert.ok(second);

        // 7. BOOKING FUNCTION
        function book(token, catalogue, project) {
            return call(
                '/student/bookings',
                'POST',
                {
                    masterProjectId: project.masterProjectId,
                    titleSetId: catalogue.titleSetId,
                    presentationTitle: project.presentationTitle
                },
                token
            );
        }

        // 8. TEST CONCURRENT BOOKING CONFLICT
        const results = await Promise.all([
            book(a, ca, first),
            book(b, cb, first)
        ]);

        assert.deepEqual(
            results.map(result => result.status).sort(),
            [201, 409]
        );

        const winner =
            results[0].status === 201 ? a : b;

        const loser =
            winner === a ? b : a;

        const booking =
            results.find(result => result.status === 201).data;

        // 9. STUDENT CANNOT BOOK A SECOND PROJECT
        assert.equal(
            (await book(winner, ca, second)).status,
            409
        );

        // 10. ANOTHER STUDENT CANNOT RELEASE THE BOOKING
        assert.equal(
            (
                await call(
                    '/student/bookings/' + booking._id + '/release',
                    'PATCH',
                    {},
                    loser
                )
            ).status,
            409
        );

        // 11. ANOTHER BATCH CAN BOOK THE SAME PROJECT
        const cross = await book(
            c,
            cc,
            cc.projects.find(
                project =>
                    project.masterProjectId === first.masterProjectId
            )
        );

        assert.equal(cross.status, 201);

        // 12. RELEASE THE FIRST BOOKING
        assert.equal(
            (
                await call(
                    '/student/bookings/' + booking._id + '/release',
                    'PATCH',
                    { reason: 'Test release' },
                    winner
                )
            ).status,
            200
        );

        // 13. CHECK BOOKING HISTORY AND TITLE SNAPSHOT
        const history = await call(
            '/student/bookings',
            'GET',
            undefined,
            winner
        );

        const releasedBooking = history.data.find(
            item => item._id === booking._id
        );

        assert.equal(
            releasedBooking.presentationTitleSnapshot,
            first.presentationTitle
        );

        assert.equal(
            releasedBooking.status,
            'released'
        );

        // 14. TEST ONE ACTIVE BOOKING PER STUDENT
        const race = await Promise.all([
            book(winner, ca, first),
            book(winner, ca, second)
        ]);

        assert.deepEqual(
            race.map(result => result.status).sort(),
            [201, 409]
        );

        // 15. CLEAN UP ACTIVE TEST BOOKINGS
        for (const [token, id] of [
            [
                winner,
                race.find(result => result.status === 201).data._id
            ],
            [c, cross.data._id]
        ]) {
            assert.equal(
                (
                    await call(
                        '/student/bookings/' + id + '/release',
                        'PATCH',
                        {},
                        token
                    )
                ).status,
                200
            );
        }
    }
);
