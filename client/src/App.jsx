
import React from 'react';

import {
  Routes,
  Route,
  Navigate,
  Outlet,
  Link
} from 'react-router-dom';

// Authentication
import { useAuth } from './context/AuthContext';

// Guest Layout and Pages
import GuestLayout from './layouts/guest/GuestLayout';
import Home from './layouts/guest/Home';
import About from './layouts/guest/About';
import Login from './layouts/guest/Login';
import Register from './layouts/guest/Register';

// User Layout and Pages
import UserLayout from './layouts/user/UserLayout';
import UserDashboard from './layouts/user/Dashboard';
import Projects from './layouts/user/Projects';
import ProjectDetail from './layouts/user/ProjectDetail';
import MyProject from './layouts/user/MyProject';
import History from './layouts/user/History';

// Admin Layout and Pages
import AdminLayout from './layouts/admin/AdminLayout';
import AdminDashboard from './layouts/admin/Dashboard';
import MasterProjects from './layouts/admin/Projects';
import TitleSets from './layouts/admin/TitleSets';
import Assignments from './layouts/admin/Assignments';
import Bookings from './layouts/admin/Bookings';
import Students from './layouts/admin/Students';
import Audit from './layouts/admin/Audit';

function Guard({ role }) {

  const { user, loading } = useAuth();

  // Check authentication loading
  if (loading) {
    return (
      <main className="workspace">
        Checking session...
      </main>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  
  if (user.role !== role) {
    return (
      <Navigate
        to={user.role === 'admin' ? '/admin' : '/user'}
        replace
      />
    );
  }

  return <Outlet />;
}

export default function App() {

  return (

    <Routes>

      <Route element={<GuestLayout />}>

        <Route index element={<Home />}/>

        <Route path="about" element={<About />} />

        <Route path="login"element={<Login />}/>

        <Route path="register" element={<Register />}
/>

      </Route>


      {/* --------------------------------
          STUDENT ROUTES
      -------------------------------- */}

      <Route element={<Guard role="student" />}>

        <Route
          path="user"
          element={<UserLayout />}
        >

          <Route
            index
            element={<UserDashboard />}
          />

          <Route
            path="projects"
            element={<Projects />}
          />

          <Route
            path="projects/:id"
            element={<ProjectDetail />}
          />

          <Route
            path="my-project"
            element={<MyProject />}
          />

          <Route
            path="history"
            element={<History />}
          />

        </Route>

      </Route>


      {/* --------------------------------
          ADMIN ROUTES
      -------------------------------- */}

      <Route element={<Guard role="admin" />}>

        <Route
          path="admin"
          element={<AdminLayout />}
        >

          <Route
            index
            element={<AdminDashboard />}
          />

          <Route
            path="projects"
            element={<MasterProjects />}
          />

          <Route
            path="title-sets"
            element={<TitleSets />}
          />

          <Route
            path="assignments"
            element={<Assignments />}
          />

          <Route
            path="bookings"
            element={<Bookings />}
          />

          <Route
            path="students"
            element={<Students />}
          />

          <Route
            path="audit"
            element={<Audit />}
          />

        </Route>

      </Route>


      {/* --------------------------------
          PAGE NOT FOUND
      -------------------------------- */}

      <Route
        path="*"
        element={
          <main className="workspace">

            <h1>Page not found.</h1>

            <Link to="/">
              Return home
            </Link>

          </main>
        }
      />

    </Routes>

  );
}
