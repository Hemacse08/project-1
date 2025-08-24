import React, { useState, useEffect, useCallback } from 'react';
import CreatePostScreen from './CreatePostScreen.js'; // This should be the ONLY import for CreatePostScreen

const styles = {
  // Main container for the entire feeds screen
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #e0f2f7 0%, #c1dce7 100%)', // Soft gradient background
    fontFamily: 'Inter, sans-serif',
    padding: '30px 15px', // Increased padding for better spacing
    boxSizing: 'border-box',
    color: '#333',
  },
  
  // Header section containing title and action buttons
  header: {
    width: '100%',
    maxWidth: '900px', // Wider max-width for better use of space
    display: 'flex',
    flexDirection: 'column', // Stack on small screens, row on large
    gap: '20px', // Space between title and buttons
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '40px', // More space below header
    padding: '20px',
    backgroundColor: 'white',
    borderRadius: '16px', // More rounded
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.1)', // Deeper shadow
    textAlign: 'center',
    '@media (min-width: 768px)': { // Responsive adjustment for larger screens
      flexDirection: 'row',
      textAlign: 'left',
    }
  },
  
  // Main heading for the feeds
  heading: {
    fontSize: '2.8em', // Larger, more prominent title
    fontWeight: '700', // Bolder
    color: '#2c3e50', // Darker, more professional color
    margin: 0,
    lineHeight: '1.2',
  },
  
  // Group for action buttons (Create Post, Logout)
  buttonGroup: {
    display: 'flex',
    gap: '15px', // Increased space between buttons
    flexWrap: 'wrap', // Allow buttons to wrap on small screens
    justifyContent: 'center', // Center buttons when wrapped
    '@media (min-width: 768px)': {
      justifyContent: 'flex-end',
    }
  },
  
  // Base style for buttons
  baseButton: {
    padding: '12px 25px', // Generous padding
    border: 'none',
    borderRadius: '10px', // Rounded corners for buttons
    fontSize: '1.1em',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease, transform 0.2s ease, box-shadow 0.3s ease',
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.1)',
    minWidth: '140px', // Minimum width for buttons
  },

  // Specific style for Create Post button
  createPostButton: {
    backgroundColor: '#3498db', // A vibrant blue for creation
    color: 'white',
    '&:hover': {
      backgroundColor: '#2980b9', // Darker blue on hover
      transform: 'translateY(-3px)', // Lift effect
      boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
    },
  },
  
  // Specific style for Logout button
  logoutButton: {
    backgroundColor: '#e74c3c', // Red for logout/danger
    color: 'white',
    '&:hover': {
      backgroundColor: '#c0392b', // Darker red on hover
      transform: 'translateY(-3px)',
      boxShadow: '0 6px 15px rgba(0, 0, 0, 0.15)',
    },
  },
  
  // Styling for the list of posts
  postList: {
    width: '100%',
    maxWidth: '900px',
    display: 'grid', // Use CSS Grid for a more flexible layout
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', // Responsive columns
    gap: '30px', // More space between cards
  },
  
  // Individual post card styling
  postCard: {
    backgroundColor: 'white',
    borderRadius: '16px', // Consistent rounding
    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.1)',
    padding: '30px', // Increased padding
    border: '1px solid #e0e0e0',
    transition: 'transform 0.2s ease, box-shadow 0.2s ease', // Smooth transition for hover
    '&:hover': {
      transform: 'translateY(-5px)', // Subtle lift on hover
      boxShadow: '0 12px 30px rgba(0, 0, 0, 0.15)', // Enhanced shadow on hover
    },
  },
  
  // Post title style
  postTitle: {
    fontSize: '1.6em', // Larger title
    fontWeight: '700',
    color: '#34495e', // Darker blue-gray
    marginBottom: '12px',
    lineHeight: '1.3',
  },
  
  // Post description style
  postDescription: {
    fontSize: '1.05em', // Slightly larger text
    color: '#555',
    marginBottom: '20px',
    lineHeight: '1.7',
  },
  
  // Post author style
  postAuthor: {
    fontSize: '0.95em',
    color: '#7f8c8d', // Muted gray for author
    textAlign: 'right',
    fontStyle: 'italic',
    marginTop: '15px',
  },
  
  // Message styles for loading, error, or no posts
  message: {
    fontSize: '1.4em',
    color: '#666',
    textAlign: 'center',
    marginTop: '50px',
    padding: '20px',
    backgroundColor: 'white',
    borderRadius: '10px',
    boxShadow: '0 4px 10px rgba(0, 0, 0, 0.08)',
  },
  errorMessage: {
    color: '#e74c3c', // Red for errors
    fontWeight: 'bold',
  },
};

const FeedsScreen = ({ onLogout }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showCreatePostForm, setShowCreatePostForm] = useState(false);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Hover states for buttons (using specific state per button for finer control)
  const [isCreateHovered, setIsCreateHovered] = useState(false);
  const [isLogoutHovered, setIsLogoutHovered] = useState(false);

  const fetchPosts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const token = localStorage.getItem('userToken');
      if (!token) {
        setError('Not authenticated. Please log in.');
        setLoading(false);
        onLogout(); // Force logout if token is missing
        return;
      }

      const response = await fetch('http://localhost:5000/api/posts', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization':` Bearer ${token}`
        },
      });

      if (!response.ok) {////////
        if (response.status === 401 || response.status === 403) {
          setError('Session expired or unauthorized. Please log in again.');
          onLogout();
          return;
        }
        throw new Error('Failed to fetch posts');
      }

      const data = await response.json();
      setPosts(data);}
     catch (err) {
      console.error('Error fetching posts:', err);
      setError('Failed to load posts. Please ensure the backend is running and you are logged in.');
    } finally {
      setLoading(false);
    }
 }, [onLogout]);

  useEffect(() => {
    fetchPosts();
  },[fetchPosts, refreshTrigger]);

  const handlePostSuccess = () => {
    setShowCreatePostForm(false);
    setRefreshTrigger(prev => prev + 1); // Trigger re-fetch of posts
  };

  const handleCancelCreatePost = () => {
    setShowCreatePostForm(false);
  };

  // Conditional rendering based on showCreatePostForm
  if (showCreatePostForm) {
    return <CreatePostScreen onPostSuccess={handlePostSuccess} onCancel={handleCancelCreatePost} />;
  }

  // Loading state display
  if (loading) {
    return (
      <div style={styles.container}>
        <p style={styles.message}>Loading posts...</p>
      </div>
    );
  }

  // Error state display
  if (error) {
    return (
      <div style={styles.container}>
        <p style={{ ...styles.message, ...styles.errorMessage }}>{error}</p>
        <button
          style={{ ...styles.baseButton, ...styles.logoutButton, marginTop: '20px' }}
          onClick={onLogout}
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.heading}>Welcome to the Feeds!</h1>
        <div style={styles.buttonGroup}>
          <button
            style={{ ...styles.baseButton, ...styles.createPostButton, ...(isCreateHovered ? styles.createPostButton['&:hover'] : null) }}
            onMouseEnter={() => setIsCreateHovered(true)}
            onMouseLeave={() => setIsCreateHovered(false)}
            onClick={() => setShowCreatePostForm(true)}
          >
            Create Post
          </button>
          <button
            style={{ ...styles.baseButton, ...styles.logoutButton, ...(isLogoutHovered ? styles.logoutButton['&:hover'] : null) }}
            onMouseEnter={() => setIsLogoutHovered(true)}
            onMouseLeave={() => setIsLogoutHovered(false)}
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </div>
      <div style={styles.postList}>
        {posts.length > 0 ? (
          posts.map((post) => (
            <div key={post._id} style={styles.postCard}>
              <h2 style={styles.postTitle}>{post.title}</h2>
              <p style={styles.postDescription}>{post.description}</p>
              <p style={styles.postAuthor}>- {post.author}</p>
            </div>
          ))
        ) : (
          <p style={{ ...styles.message, gridColumn: '1 / -1' }}>No posts found. Create the first one!</p>
        )}
      </div>
    </div>
  );
};

export default FeedsScreen;