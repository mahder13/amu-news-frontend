import { useState, useEffect } from "react";
import axios from "axios";
import avatar8 from '../asset/team.png';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [actionType, setActionType] = useState(""); // 'role' or 'faculty'
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
    fetchFaculties();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axios.get("http://localhost:5000/api/users");
      setUsers(response.data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFaculties = async () => {
    const token = localStorage.getItem('token');
    try {
      const response = await axios.get("http://localhost:5000/api/faculties", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setFaculties(response.data.data);
      console.log(response.data.data);
    } catch (error) {
      console.error("Failed to fetch faculties:", error);
    }
  };



  const handleRoleChange = (user, newRole) => {
    setSelectedUser({ ...user, newRole });
    setActionType("role");
    setShowConfirmation(true);
  };

  const handleFacultyChange = (user, newFacultyId) => {
    setSelectedUser({ ...user, newFacultyId });
    setActionType("faculty");
    setShowConfirmation(true);
  };

  const confirmChange = async () => {
    if (!selectedUser) return;

    try {
      if (actionType === "role") {
        // Update role
        await axios.put(`http://localhost:5000/api/users/${selectedUser._id}/role`, {
          role: selectedUser.newRole
        });
      } else if (actionType === "faculty") {
        // Update faculty
        await axios.put(`http://localhost:5000/api/users/${selectedUser._id}/faculty`, {
          facultyId: selectedUser.newFacultyId
        });
      }

      // Refresh user list
      await fetchUsers();
    } catch (error) {
      console.error(`Failed to update ${actionType}:`, error);
    } finally {
      setSelectedUser(null);
      setShowConfirmation(false);
    }
  };

  const handleDelete = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user? This will remove all their data permanently.")) {
      try {
        // Delete user profile first
        await axios.delete(`http://localhost:5000/api/users/profiles/${userId}`);
        // Then delete the user
        await axios.delete(`http://localhost:5000/api/users/${userId}`);
        // Refresh user list
        await fetchUsers();
      } catch (error) {
        console.error("Failed to delete user:", error);
      }
    }
  };

  if (loading) return <div>Loading users...</div>;

  return (
    <div className="container mt-4">
      <h2 className="mb-3">User Management</h2>
      <div className="table-responsive">
        <table className="table custom-table">
          <thead>
            <tr>
              <th>Profile</th>
              <th>Name</th>
              <th>Email</th>
             
              <th>Faculty</th>
              <th>Role</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user._id}>
                <td>
                  <img
                    src={user.profileImage?`http://localhost:5000${user.profileImage}` : avatar8}
                    alt="Profile"
                    className="profile-img"
                    style={{ width: '40px', height: '40px', borderRadius: '50%' }}
                  />
                </td>
                <td>{user.username}</td>
                <td>{user.email}</td>
                
                <td>
                  <select
                    value={user.facultyId || ""}
                    onChange={(e) => handleFacultyChange(user, e.target.value)}
                    className="form-select form-select-sm"
                  >
                   {!user.facultyId  &&<option >No Faculty</option>}
                    {faculties.map((faculty) => (
                      <option key={faculty._id} value={faculty._id}>
                        {faculty.facultyName}
                      </option>
                    ))}
                  </select>
                </td>
                <td>
                  <select
                    value={user.role}
                    onChange={(e) => handleRoleChange(user, e.target.value)}
                    className="form-select form-select-sm"
                  >
                    <option value="student">Student</option>
                    <option value="faculty">Faculty</option>
                    <option value="admin">Admin</option>
                  </select>
                </td>
                <td>
                  <button
                    onClick={() => handleDelete(user._id)}
                    className="btn btn-danger btn-sm"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Confirmation Modal */}
      {showConfirmation && (
        <div className="modal fade show" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title">Confirm Change</h5>
              </div>
              <div className="modal-body">
                {actionType === "role" ? (
                  <p>Are you sure you want to change {selectedUser.username}'s role to {selectedUser.newRole}?</p>
                ) : (
                  <p>Are you sure you want to change {selectedUser.username}'s faculty?</p>
                )}
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowConfirmation(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={confirmChange}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;