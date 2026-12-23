
import React from 'react';
import { Outlet } from 'react-router-dom';

import {
  Brand,
  Nav,
  Account
} from '../../components/UI';

export default function UserLayout() {

  return (
    <>
      <style>
        {`
          * {
            box-sizing: border-box;
          }

          .user-layout {
            min-height: 100vh;
            background: #f8fafc;
          }

          /* Navigation Header */

          .user-nav {
            width: 100%;
            min-height: 75px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 25px;
            padding: 12px 5%;
            background: #0f172a;
            color: white;
            box-shadow: 0 3px 12px rgba(0,0,0,0.12);
            position: sticky;
            top: 0;
            z-index: 1000;
          }

          .user-nav nav {
            display: flex;
            align-items: center;
            justify-content: center;
            flex: 1;
          }

          /* Navigation Links */

          .user-nav nav a {
            color: #cbd5e1;
            text-decoration: none;
            padding: 10px 15px;
            border-radius: 7px;
            font-size: 14px;
            font-weight: 500;
            transition: 0.3s ease;
          }

          .user-nav nav a:hover {
            background: #1e293b;
            color: white;
          }

          .user-nav nav a.active {
            background: #2563eb;
            color: white;
          }

          /* Main Workspace */

          .workspace {
            width: 100%;
            max-width: 1450px;
            min-height: calc(100vh - 75px);
            margin: 0 auto;
            padding: 35px 5%;
          }

          /* Responsive Design */

          @media (max-width: 900px) {

            .user-nav {
              flex-wrap: wrap;
              gap: 12px;
              padding: 15px 4%;
            }

            .user-nav nav {
              order: 3;
              width: 100%;
              flex-basis: 100%;
              overflow-x: auto;
              justify-content: flex-start;
            }

            .user-nav nav a {
              white-space: nowrap;
            }

            .workspace {
              padding: 25px 4%;
            }
          }

          @media (max-width: 500px) {

            .user-nav {
              gap: 10px;
            }

            .user-nav nav a {
              padding: 9px 11px;
              font-size: 12px;
            }

            .workspace {
              padding: 20px 15px;
            }
          }
        `}
      </style>

      <div className="user-layout">

        {/* Header */}

        <header className="user-nav">

          {/* Brand Logo */}

          <Brand />

          {/* Navigation Menu */}

          <nav>
            <Nav
              items={[
                ['/user', 'Overview', '⌂'],
                ['/user/projects', 'Projects', '◇'],
                ['/user/my-project', 'My project', '✓'],
                ['/user/history', 'History', '◷']
              ]}
            />
          </nav>

          {/* User Account */}

          <Account />

        </header>

        {/* Main Content */}

        <main className="workspace">
          <Outlet />
        </main>

      </div>
    </>
  );
}
