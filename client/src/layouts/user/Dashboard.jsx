
import React from 'react';
import { Link } from 'react-router-dom';
import { Heading, Load, useLoad } from '../../components/UI';
import { useAuth } from '../../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const state = useLoad('/student/bookings');

  const firstName = user?.name?.split(' ')[0] || 'Student';

  return (
    <>
      <style>
        {`
          .student-banner {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: 35px;
            margin: 25px 0;
            background: linear-gradient(135deg, #0f172a, #1e40af);
            color: white;
            border-radius: 14px;
          }

          .student-banner .eyebrow {
            font-size: 12px;
            letter-spacing: 2px;
            color: #bfdbfe;
            font-weight: 600;
            margin-bottom: 12px;
          }

          .student-banner h2 {
            font-size: 28px;
            margin: 0 0 12px;
          }

          .student-banner p {
            color: #dbeafe;
            margin-bottom: 22px;
          }

          .student-banner .light {
            display: inline-block;
            background: white;
            color: #1e40af;
            padding: 11px 20px;
            border-radius: 7px;
            text-decoration: none;
            font-weight: 600;
          }

          .student-banner .light:hover {
            background: #dbeafe;
          }

          .banner-icon {
            font-size: 75px;
            color: #93c5fd;
          }

          .three {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            margin-top: 25px;
          }

          .three .panel {
            background: white;
            padding: 22px;
            border-radius: 12px;
            border: 1px solid #e2e8f0;
            box-shadow: 0 3px 12px rgba(0,0,0,0.04);
          }

          .metric small {
            display: block;
            color: #64748b;
            font-size: 14px;
            margin-bottom: 15px;
          }

          .metric strong {
            display: block;
            font-size: 32px;
            color: #0f172a;
            margin-bottom: 12px;
          }

          .metric .small-metric {
            font-size: 17px;
            line-height: 1.5;
          }

          .metric a {
            color: #2563eb;
            text-decoration: none;
            font-size: 14px;
            font-weight: 600;
          }

          .metric a:hover {
            text-decoration: underline;
          }

          @media (max-width: 768px) {
            .three {
              grid-template-columns: 1fr;
            }

            .student-banner {
              padding: 25px;
            }

            .student-banner h2 {
              font-size: 23px;
            }

            .banner-icon {
              font-size: 45px;
            }
          }
        `}
      </style>

      <Heading
        tag="STUDENT WORKSPACE"
        title={`Welcome, ${firstName}.`}
        description={
          user?.batchId
            ? `Your academic batch · ${user.batchId}`
            : 'Your administrator needs to assign your batch.'
        }
      />

      <div className="student-banner">
        <div>
          <div className="eyebrow">
            MAKE SOMETHING MEANINGFUL
          </div>

          <h2>Your next idea starts here.</h2>

          <p>
            Find a project that matches your interests
            and academic goals.
          </p>

          <Link className="btn light" to="/user/projects">
            Browse catalogue →
          </Link>
        </div>

        <span className="banner-icon">✳</span>
      </div>

      <Load state={state}>
        {(data) => {
          const bookings = Array.isArray(data) ? data : [];

          const activeBookings = bookings.filter(
            b => b.status === 'active'
          );

          const releasedBookings = bookings.filter(
            b => b.status === 'released'
          );

          const currentProject = bookings.find(
            b =>
              b.status === 'active' &&
              b.batchId === user?.batchId
          );

          return (
            <div className="three">

              <div className="panel metric">
                <small>Active bookings</small>
                <strong>{activeBookings.length}</strong>
              </div>

              <div className="panel metric">
                <small>Released projects</small>
                <strong>{releasedBookings.length}</strong>
              </div>

              <div className="panel metric">
                <small>Your current project</small>

                <strong className="small-metric">
                  {currentProject?.presentationTitleSnapshot ||
                    'Not selected'}
                </strong>

                <Link to="/user/my-project">
                  View booking →
                </Link>
              </div>

            </div>
          );
        }}
      </Load>
    </>
  );
}
