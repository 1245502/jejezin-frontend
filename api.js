// API Configuration
const API_BASE_URL = window.location.hostname === 'localhost' 
    ? 'http://localhost:3000' 
    : 'https://jejezin-backend.onrender.com';

// API Functions
async function apiRequest(endpoint, options = {}) {
    const url = `${API_BASE_URL}/api${endpoint}`;
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
        },
    };
    
    const mergedOptions = { ...defaultOptions, ...options };
    
    try {
        const response = await fetch(url, mergedOptions);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Erro na requisição');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// User API
async function getUsers() {
    try {
        const users = await apiRequest('/users');
        return users;
    } catch (error) {
        console.error('Erro ao buscar usuários:', error);
        return [];
    }
}

async function getUserById(id) {
    try {
        const user = await apiRequest(`/users/${id}`);
        return user;
    } catch (error) {
        console.error('Erro ao buscar usuário:', error);
        return null;
    }
}

async function createUser(userData) {
    try {
        const user = await apiRequest('/users', {
            method: 'POST',
            body: JSON.stringify(userData),
        });
        return user;
    } catch (error) {
        throw error;
    }
}

async function updateUser(id, userData) {
    try {
        await apiRequest(`/users/${id}`, {
            method: 'PUT',
            body: JSON.stringify(userData),
        });
        return true;
    } catch (error) {
        throw error;
    }
}

async function deleteUser(id) {
    try {
        await apiRequest(`/users/${id}`, {
            method: 'DELETE',
        });
        return true;
    } catch (error) {
        throw error;
    }
}

async function loginUser(email, password) {
    try {
        const user = await apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
        return user;
    } catch (error) {
        throw error;
    }
}

// Posts API
async function getPosts() {
    try {
        const posts = await apiRequest('/posts');
        return posts;
    } catch (error) {
        console.error('Erro ao buscar posts:', error);
        return [];
    }
}

async function createPost(postData) {
    try {
        const post = await apiRequest('/posts', {
            method: 'POST',
            body: JSON.stringify(postData),
        });
        return post;
    } catch (error) {
        throw error;
    }
}

// Follow API
async function followUser(followerId, followingId) {
    try {
        await apiRequest('/follow', {
            method: 'POST',
            body: JSON.stringify({ follower_id: followerId, following_id: followingId }),
        });
        return true;
    } catch (error) {
        throw error;
    }
}

async function unfollowUser(followerId, followingId) {
    try {
        await apiRequest(`/follow?follower_id=${followerId}&following_id=${followingId}`, {
            method: 'DELETE',
        });
        return true;
    } catch (error) {
        throw error;
    }
}

async function getFollowers(userId) {
    try {
        const followers = await apiRequest(`/followers/${userId}`);
        return followers;
    } catch (error) {
        console.error('Erro ao buscar seguidores:', error);
        return [];
    }
}

async function getFollowing(userId) {
    try {
        const following = await apiRequest(`/following/${userId}`);
        return following;
    } catch (error) {
        console.error('Erro ao buscar seguindo:', error);
        return [];
    }
}

async function isFollowing(followerId, followingId) {
    try {
        const result = await apiRequest(`/is-following?follower_id=${followerId}&following_id=${followingId}`);
        return result.isFollowing;
    } catch (error) {
        console.error('Erro ao verificar seguindo:', error);
        return false;
    }
}

// Messages API
async function getMessages(user1Id, user2Id) {
    try {
        const messages = await apiRequest(`/messages?user1_id=${user1Id}&user2_id=${user2Id}`);
        return messages;
    } catch (error) {
        console.error('Erro ao buscar mensagens:', error);
        return [];
    }
}

async function sendMessage(senderId, receiverId, text) {
    try {
        const message = await apiRequest('/messages', {
            method: 'POST',
            body: JSON.stringify({ sender_id: senderId, receiver_id: receiverId, text }),
        });
        return message;
    } catch (error) {
        throw error;
    }
}
