// ============================================
// JEJEZIN TV - REDE SOCIAL
// Sistema completo de rede social com localStorage
// ============================================

// ============================================
// STORAGE KEYS
// ============================================

const STORAGE_KEYS = {
    USERS: 'jejezin_tv_users',
    CURRENT_USER: 'jejezin_tv_current_user',
    POSTS: 'jejezin_tv_posts',
    LIKES: 'jejezin_tv_likes',
    COMMENTS: 'jejezin_tv_comments',
    FOLLOWERS: 'jejezin_tv_followers',
    SESSION: 'jejezin_tv_session',
    MESSAGES: 'jejezin_tv_messages',
    CONVERSATIONS: 'jejezin_tv_conversations'
};

// ============================================
// DOM ELEMENTS
// ============================================

const loginScreen = document.getElementById('loginScreen');
const appContainer = document.getElementById('appContainer');
const loginForm = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');
const tabBtns = document.querySelectorAll('.tab-btn');
const logoutBtn = document.getElementById('logoutBtn');
const postsContainer = document.getElementById('postsContainer');
const editProfileModal = document.getElementById('editProfileModal');
const editProfileForm = document.getElementById('editProfileForm');
const closeModal = document.getElementById('closeModal');
const editProfileBtn = document.getElementById('editProfileBtn');
const messagesModal = document.getElementById('messagesModal');
const closeMessagesModalBtn = document.getElementById('closeMessagesModal');
const searchModal = document.getElementById('searchModal');
const userProfileModal = document.getElementById('userProfileModal');
const accountSettingsModal = document.getElementById('accountSettingsModal');

// ============================================
// INITIALIZATION
// ============================================

async function initializeApp() {
    console.log('Inicializando aplicação...');
    
    // Check if user is logged in
    const sessionUser = localStorage.getItem(STORAGE_KEYS.SESSION);
    if (sessionUser) {
        const user = JSON.parse(sessionUser);
        await showApp(user);
    } else {
        showLogin();
    }
    
    // Setup event listeners
    setupEventListeners();
    
}

// ============================================
// AUTHENTICATION SYSTEM
// ============================================

function setupEventListeners() {
    console.log('Configurando event listeners...');
    
    // Tab switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            switchTab(tab);
        });
    });
    
    // Login form
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
        console.log('Event listener de login configurado');
    } else {
        console.error('loginForm não encontrado!');
    }
    
    // Register form
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegister);
        console.log('Event listener de registro configurado');
    } else {
        console.error('registerForm não encontrado!');
    }
    
    // Logout
    logoutBtn.addEventListener('click', handleLogout);
    
    // Edit profile modal
    editProfileBtn.addEventListener('click', openEditProfileModal);
    closeModal.addEventListener('click', closeEditProfileModal);
    editProfileForm.addEventListener('submit', handleEditProfile);
    
    // Messages modal
    closeMessagesModalBtn.addEventListener('click', closeMessagesModal);
    document.getElementById('backToConversations').addEventListener('click', backToConversations);
    document.getElementById('sendMessageBtn').addEventListener('click', sendMessage);
    document.getElementById('chatInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') sendMessage();
    });
    
    // File uploads
    document.getElementById('avatarUpload').addEventListener('change', handleAvatarUpload);
    document.getElementById('coverUpload').addEventListener('change', handleCoverUpload);
    
    // Search functionality
    document.getElementById('searchInput').addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            searchUsers(e.target.value);
        }
    });
    
    // Search modal
    document.getElementById('closeSearchModal').addEventListener('click', closeSearchModal);
    
    // User profile modal
    document.getElementById('closeUserProfileModal').addEventListener('click', closeUserProfileModal);
    
    // Account settings modal
    document.getElementById('closeAccountSettingsModal').addEventListener('click', closeAccountSettingsModal);
}

function switchTab(tab) {
    tabBtns.forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.tab === tab) {
            btn.classList.add('active');
        }
    });
    
    if (tab === 'login') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
    }
}

async function handleLogin(e) {
    e.preventDefault();
    console.log('Tentando fazer login...');
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const rememberMe = document.getElementById('rememberMe').checked;
    
    console.log('Email:', email);
    console.log('Senha:', password);
    
    try {
        const user = await loginUser(email, password);
        
        if (user) {
            console.log('Login bem-sucedido para:', user.username);
            localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
            if (rememberMe) {
                localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
            }
            await showApp(user);
        }
    } catch (error) {
        console.error('Login falhou:', error);
        alert('E-mail ou senha incorretos');
    }
}

async function handleRegister(e) {
    e.preventDefault();
    console.log('Tentando criar conta...');
    
    const name = document.getElementById('registerName').value;
    const username = document.getElementById('registerUsername').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    
    console.log('Nome:', name);
    console.log('Username:', username);
    console.log('Email:', email);
    console.log('Senha:', password);
    
    // Validation
    if (password !== confirmPassword) {
        console.error('Senhas não coincidem');
        alert('As senhas não coincidem');
        return;
    }
    
    try {
        const userData = {
            name: name,
            username: username,
            email: email,
            password: password
        };
        
        const newUser = await createUser(userData);
        
        console.log('Usuário criado com sucesso:', newUser);
        
        // Save user to file
        saveUserToFile(newUser);
        
        // Show email notification
        showEmailNotification(newUser);
        
        // Auto login
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(newUser));
        await showApp(newUser);
        
    } catch (error) {
        console.error('Erro ao criar conta:', error);
        alert(error.message || 'Erro ao criar conta');
    }
}

function handleLogout() {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    showLogin();
}

function showLogin() {
    loginScreen.style.display = 'flex';
    appContainer.style.display = 'none';
}

async function showApp(user) {
    loginScreen.style.display = 'none';
    appContainer.style.display = 'block';
    
    // Update UI with user data
    updateProfileUI(user);
    await loadPosts();
    await loadSuggestions();
}

// ============================================
// USER MANAGEMENT
// ============================================

async function getUsers() {
    try {
        const users = await window.getUsers();
        console.log('Usuários recuperados da API:', users.length);
        return users;
    } catch (error) {
        console.error('Erro ao buscar usuários:', error);
        return [];
    }
}

async function saveUsers(users) {
    // Not needed with API - each operation is handled individually
    console.log('saveUsers não é necessário com API');
}

function getCurrentUser() {
    const sessionUser = localStorage.getItem(STORAGE_KEYS.SESSION);
    return sessionUser ? JSON.parse(sessionUser) : null;
}

async function updateUser(updatedUser) {
    try {
        await window.updateUser(updatedUser.id, updatedUser);
        localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(updatedUser));
        return true;
    } catch (error) {
        console.error('Erro ao atualizar usuário:', error);
        return false;
    }
}

// ============================================
// PROFILE SYSTEM
// ============================================

function updateProfileUI(user) {
    // Update header avatar
    document.querySelector('.user-avatar').src = user.avatar;
    
    // Update profile card
    document.getElementById('profileName').textContent = user.name;
    document.getElementById('profileUsername').textContent = user.username;
    document.getElementById('profileBio').textContent = user.bio || 'Sem bio';
    document.querySelector('.profile-avatar').src = user.avatar;
    document.querySelector('.profile-cover img').src = user.cover;
    
    // Update stats
    document.getElementById('postsCount').textContent = user.posts;
    document.getElementById('followersCount').textContent = user.followers;
    document.getElementById('followingCount').textContent = user.following;
    
    // Update create post avatar
    document.querySelector('.user-avatar-small').src = user.avatar;
}

function openEditProfileModal() {
    const user = getCurrentUser();
    
    document.getElementById('editName').value = user.name;
    document.getElementById('editUsername').value = user.username;
    document.getElementById('editBio').value = user.bio;
    document.getElementById('avatarPreview').src = user.avatar;
    document.getElementById('coverPreview').src = user.cover;
    
    editProfileModal.style.display = 'flex';
}

function closeEditProfileModal() {
    editProfileModal.style.display = 'none';
}

function handleEditProfile(e) {
    e.preventDefault();
    
    const user = getCurrentUser();
    
    user.name = document.getElementById('editName').value;
    user.username = document.getElementById('editUsername').value;
    user.bio = document.getElementById('editBio').value;
    user.avatar = document.getElementById('avatarPreview').src;
    user.cover = document.getElementById('coverPreview').src;
    
    const newPassword = document.getElementById('editPassword').value;
    if (newPassword) {
        user.password = newPassword;
    }
    
    updateUser(user);
    updateProfileUI(user);
    closeEditProfileModal();
}

function handleAvatarUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('avatarPreview').src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

function handleCoverUpload(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('coverPreview').src = e.target.result;
        };
        reader.readAsDataURL(file);
    }
}

// ============================================
// POSTS SYSTEM
// ============================================

function getPosts() {
    const posts = localStorage.getItem(STORAGE_KEYS.POSTS);
    return posts ? JSON.parse(posts) : [];
}

function savePosts(posts) {
    localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
}

async function createPost(content, imageUrl = null, videoUrl = null) {
    const user = getCurrentUser();
    
    try {
        const postData = {
            user_id: user.id,
            content: content,
            image_url: imageUrl,
            video_url: videoUrl
        };
        
        await window.createPost(postData);
        
        // Update user post count
        user.posts++;
        await window.updateUser(user.id, user);
        updateProfileUI(user);
        
        await loadPosts();
    } catch (error) {
        console.error('Erro ao criar post:', error);
        alert('Erro ao criar post');
    }
}

async function loadPosts() {
    try {
        const posts = await getPosts();
        const likes = JSON.parse(localStorage.getItem(STORAGE_KEYS.LIKES) || '{}');
        const comments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || '{}');
        
        postsContainer.innerHTML = '';
        
        posts.forEach(post => {
            const postCard = createPostCard(post, likes, comments);
            postsContainer.appendChild(postCard);
        });
    } catch (error) {
        console.error('Erro ao carregar posts:', error);
    }
}

function createPostCard(post, likes, comments) {
    const card = document.createElement('div');
    card.className = 'post-card';
    
    const postLikes = likes[post.id] || 0;
    const postComments = comments[post.id] || [];
    const isLiked = localStorage.getItem(`liked_${post.id}`) === 'true';
    
    const date = new Date(post.timestamp);
    const timeAgo = getTimeAgo(date);
    
    let mediaHtml = '';
    if (post.imageUrl) {
        mediaHtml = `<img src="${post.imageUrl}" alt="Post image" class="post-image">`;
    } else if (post.videoUrl) {
        mediaHtml = `<video src="${post.videoUrl}" class="post-video" controls></video>`;
    }
    
    card.innerHTML = `
        <div class="post-header">
            <div class="post-avatar">
                <img src="${post.author.avatar}" alt="${post.author.name}">
            </div>
            <div class="post-user-info">
                <h4>${post.author.name}</h4>
                <span>${post.author.username} • ${timeAgo}</span>
            </div>
        </div>
        <div class="post-content">
            ${post.content}
        </div>
        ${mediaHtml}
        <div class="post-actions">
            <button class="post-action ${isLiked ? 'liked' : ''}" onclick="toggleLike(${post.id})">
                <svg viewBox="0 0 24 24" fill="${isLiked ? 'currentColor' : 'none'}" stroke="currentColor">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/>
                </svg>
                ${postLikes}
            </button>
            <button class="post-action" onclick="toggleComments(${post.id})">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                </svg>
                ${postComments.length}
            </button>
            <button class="post-action">
                <svg viewBox="0 0 24 24" fill="currentColor">
                    <path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92s2.92-1.31 2.92-2.92-1.31-2.92-2.92-2.92z"/>
                </svg>
                Compartilhar
            </button>
        </div>
        <div class="comments-section" id="comments-${post.id}" style="display: none;">
            <div class="comments-list">
                ${postComments.map(comment => `
                    <div class="comment">
                        <strong>${comment.author}:</strong> ${comment.text}
                    </div>
                `).join('')}
            </div>
            <div class="comment-input-container">
                <input type="text" class="comment-input" placeholder="Escreva um comentário..." id="comment-input-${post.id}">
                <button class="comment-btn" onclick="addComment(${post.id})">Enviar</button>
            </div>
        </div>
    `;
    
    return card;
}

function getTimeAgo(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return 'agora mesmo';
    if (seconds < 3600) return `${Math.floor(seconds / 60)} min`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)} h`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)} dias`;
    
    return date.toLocaleDateString('pt-BR');
}

// ============================================
// LIKES SYSTEM
// ============================================

function toggleLike(postId) {
    const likes = JSON.parse(localStorage.getItem(STORAGE_KEYS.LIKES) || '{}');
    const isLiked = localStorage.getItem(`liked_${postId}`) === 'true';
    
    if (isLiked) {
        likes[postId] = (likes[postId] || 0) - 1;
        localStorage.setItem(`liked_${postId}`, 'false');
    } else {
        likes[postId] = (likes[postId] || 0) + 1;
        localStorage.setItem(`liked_${postId}`, 'true');
    }
    
    localStorage.setItem(STORAGE_KEYS.LIKES, JSON.stringify(likes));
    loadPosts();
}

// ============================================
// COMMENTS SYSTEM
// ============================================

function toggleComments(postId) {
    const commentsSection = document.getElementById(`comments-${postId}`);
    commentsSection.style.display = commentsSection.style.display === 'none' ? 'block' : 'none';
}

function addComment(postId) {
    const input = document.getElementById(`comment-input-${postId}`);
    const text = input.value.trim();
    
    if (!text) return;
    
    const user = getCurrentUser();
    const comments = JSON.parse(localStorage.getItem(STORAGE_KEYS.COMMENTS) || '{}');
    
    if (!comments[postId]) {
        comments[postId] = [];
    }
    
    comments[postId].push({
        id: Date.now(),
        author: user.name,
        username: user.username,
        text: text,
        timestamp: new Date().toISOString()
    });
    
    localStorage.setItem(STORAGE_KEYS.COMMENTS, JSON.stringify(comments));
    input.value = '';
    loadPosts();
    
    // Keep comments section open
    setTimeout(() => {
        const commentsSection = document.getElementById(`comments-${postId}`);
        commentsSection.style.display = 'block';
    }, 100);
}

// ============================================
// FOLLOWERS SYSTEM
// ============================================

async function loadSuggestions() {
    const users = await getUsers();
    const currentUser = getCurrentUser();
    const suggestionsList = document.getElementById('suggestionsList');
    
    // Filter out current user and already following
    const suggestions = [];
    for (const u of users) {
        if (u.id !== currentUser.id) {
            const isFollowing = await window.isFollowing(currentUser.id, u.id);
            if (!isFollowing) {
                suggestions.push(u);
            }
        }
    }
    
    const limitedSuggestions = suggestions.slice(0, 5);
    
    suggestionsList.innerHTML = '';
    
    limitedSuggestions.forEach(user => {
        const suggestionItem = document.createElement('div');
        suggestionItem.className = 'suggestion-item';
        suggestionItem.innerHTML = `
            <div class="suggestion-avatar">
                <img src="${user.avatar}" alt="${user.name}">
            </div>
            <div class="suggestion-info">
                <div class="suggestion-name">${user.name}</div>
                <div class="suggestion-username">${user.username}</div>
            </div>
            <div class="suggestion-actions">
                <button class="follow-btn" onclick="followUser(${user.id})">Seguir</button>
                <button class="message-btn" onclick="startConversation(${user.id})">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                    </svg>
                </button>
            </div>
        `;
        suggestionsList.appendChild(suggestionItem);
    });
}

async function startConversation(userId) {
    const users = await getUsers();
    const user = users.find(u => u.id === userId);
    
    if (user) {
        showMessages();
        await openChat(user);
    }
}

function isFollowing(userId, targetUserId) {
    const followers = JSON.parse(localStorage.getItem(STORAGE_KEYS.FOLLOWERS) || '{}');
    const userFollows = followers[userId] || [];
    return userFollows.includes(targetUserId);
}

async function followUser(targetUserId) {
    const currentUser = getCurrentUser();
    const users = await getUsers();
    const targetUser = users.find(u => u.id === targetUserId);
    
    if (!targetUser) return;
    
    try {
        await window.followUser(currentUser.id, targetUserId);
        
        // Update user stats
        currentUser.following++;
        targetUser.followers++;
        
        // Update users in storage
        await window.updateUser(currentUser.id, currentUser);
        await window.updateUser(targetUserId, targetUser);
        
        // Update UI
        updateProfileUI(currentUser);
        await loadSuggestions();
    } catch (error) {
        console.error('Erro ao seguir usuário:', error);
        alert('Erro ao seguir usuário');
    }
}

// ============================================
// CREATE POST HANDLER
// ============================================

const postInput = document.querySelector('.post-input');
const actionBtns = document.querySelectorAll('.create-post-actions .action-btn');

// Setup media upload buttons
actionBtns.forEach((btn, index) => {
    btn.addEventListener('click', () => {
        if (index === 0) {
            // Photo upload
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';
            input.onchange = (e) => handleMediaUpload(e.target.files[0], 'image');
            input.click();
        } else if (index === 1) {
            // Video upload
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'video/*';
            input.onchange = (e) => handleMediaUpload(e.target.files[0], 'video');
            input.click();
        }
    });
});

let pendingMedia = null;
let pendingMediaType = null;

function handleMediaUpload(file, type) {
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
        pendingMedia = e.target.result;
        pendingMediaType = type;
        
        // Show preview and ask for confirmation
        const content = prompt('Digite a descrição do post (ou deixe vazio):');
        if (content !== null) {
            if (type === 'image') {
                createPost(content || '', pendingMedia);
            } else {
                createPost(content || '', null, pendingMedia);
            }
        }
        
        pendingMedia = null;
        pendingMediaType = null;
    };
    reader.readAsDataURL(file);
}

// Post with Enter key
postInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const content = postInput.value.trim();
        if (content) {
            createPost(content);
            postInput.value = '';
        }
    }
});

// ============================================
// MESSAGES SYSTEM
// ============================================

let currentChatUserId = null;

function showMessages() {
    messagesModal.style.display = 'flex';
    loadConversations();
}

function closeMessagesModal() {
    messagesModal.style.display = 'none';
    currentChatUserId = null;
}

function getConversations() {
    const conversations = localStorage.getItem(STORAGE_KEYS.CONVERSATIONS);
    return conversations ? JSON.parse(conversations) : {};
}

function saveConversations(conversations) {
    localStorage.setItem(STORAGE_KEYS.CONVERSATIONS, JSON.stringify(conversations));
}

function getMessages() {
    const messages = localStorage.getItem(STORAGE_KEYS.MESSAGES);
    return messages ? JSON.parse(messages) : {};
}

function saveMessages(messages) {
    localStorage.setItem(STORAGE_KEYS.MESSAGES, JSON.stringify(messages));
}

async function loadConversations() {
    const currentUser = getCurrentUser();
    const users = await getUsers();
    const conversationsList = document.getElementById('conversationsList');
    
    conversationsList.innerHTML = '';
    
    // Get users that current user is following
    const following = await getFollowing(currentUser.id);
    
    if (following.length === 0) {
        conversationsList.innerHTML = `
            <div style="padding: 20px; text-align: center; color: var(--text-secondary);">
                <p>Nenhuma conversa ainda</p>
                <p style="font-size: 0.85rem; margin-top: 8px;">Siga outros usuários para começar a conversar</p>
            </div>
        `;
        return;
    }
    
    following.forEach(otherUser => {
        const conversationItem = document.createElement('div');
        conversationItem.className = 'conversation-item';
        conversationItem.innerHTML = `
            <div class="conversation-avatar">
                <img src="${otherUser.avatar}" alt="${otherUser.name}">
            </div>
            <div class="conversation-info">
                <div class="conversation-name">${otherUser.name}</div>
                <div class="conversation-last-message">Clique para conversar</div>
            </div>
        `;
        
        conversationItem.addEventListener('click', () => openChat(otherUser));
        conversationsList.appendChild(conversationItem);
    });
}

async function openChat(user) {
    const currentUser = getCurrentUser();
    currentChatUserId = user.id;
    
    // Update chat header
    document.getElementById('chatUserAvatar').src = user.avatar;
    document.getElementById('chatUserName').textContent = user.name;
    document.getElementById('chatUserUsername').textContent = user.username;
    
    // Show chat area
    document.getElementById('conversationsList').style.display = 'none';
    document.getElementById('noConversation').style.display = 'none';
    document.getElementById('chatArea').style.display = 'flex';
    
    // Load messages
    await loadChatMessages(currentUser.id, user.id);
}

async function loadChatMessages(userId1, userId2) {
    try {
        const messages = await getMessages(userId1, userId2);
        
        const chatMessages = document.getElementById('chatMessages');
        chatMessages.innerHTML = '';
        
        messages.forEach(msg => {
            const messageDiv = document.createElement('div');
            messageDiv.className = `message ${msg.sender_id === userId1 ? 'sent' : 'received'}`;
            messageDiv.innerHTML = `
                <div class="message-text">${msg.text}</div>
                <div class="message-time">${getTimeAgoShort(new Date(msg.created_at))}</div>
            `;
            chatMessages.appendChild(messageDiv);
        });
        
        // Scroll to bottom
        chatMessages.scrollTop = chatMessages.scrollHeight;
    } catch (error) {
        console.error('Erro ao carregar mensagens:', error);
    }
}

function backToConversations() {
    document.getElementById('chatArea').style.display = 'none';
    document.getElementById('conversationsList').style.display = 'block';
    document.getElementById('noConversation').style.display = 'flex';
    currentChatUserId = null;
    loadConversations();
}

async function sendMessage() {
    const chatInput = document.getElementById('chatInput');
    const text = chatInput.value.trim();
    
    if (!text || !currentChatUserId) return;
    
    const currentUser = getCurrentUser();
    
    try {
        await window.sendMessage(currentUser.id, currentChatUserId, text);
        chatInput.value = '';
        
        // Reload chat messages
        await loadChatMessages(currentUser.id, currentChatUserId);
    } catch (error) {
        console.error('Erro ao enviar mensagem:', error);
        alert('Erro ao enviar mensagem');
    }
}

function getTimeAgoShort(date) {
    const seconds = Math.floor((new Date() - date) / 1000);
    
    if (seconds < 60) return 'agora';
    if (seconds < 3600) return `${Math.floor(seconds / 60)}min`;
    if (seconds < 86400) return `${Math.floor(seconds / 3600)}h`;
    if (seconds < 604800) return `${Math.floor(seconds / 86400)}d`;
    
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

// ============================================
// FILE SYSTEM FUNCTIONS
// ============================================

function saveUserToFile(user) {
    // Create file content
    const fileContent = `====================================
CONTA JEJEZIN TV
====================================
Nome de usuário: ${user.username}
Senha: ${user.password}
Nome completo: ${user.name}
Email: ${user.email}
ID: ${user.id}
Data de criação: ${new Date(user.createdAt).toLocaleString('pt-BR')}
====================================`;

    // Create blob and download
    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conta_${user.username.replace('@', '')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    console.log('Arquivo da conta gerado para download');
}

function showEmailNotification(user) {
    const notificationHtml = `
        <div style="position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 12px; box-shadow: 0 10px 40px rgba(0,0,0,0.3); z-index: 10000; max-width: 400px; animation: slideIn 0.5s ease;">
            <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
                    <path d="M20 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z"/>
                </svg>
                <h3 style="margin: 0; font-size: 18px;">Email Enviado!</h3>
            </div>
            <p style="margin: 0 0 12px 0; font-size: 14px; line-height: 1.5;">
                Um email de confirmação foi enviado para <strong>${user.email}</strong>
            </p>
            <p style="margin: 0; font-size: 13px; opacity: 0.9;">
                Bem-vindo Ã  rede social JEJEZIN TV! 🎉
            </p>
            <button onclick="this.parentElement.remove()" style="margin-top: 12px; padding: 8px 16px; background: rgba(255,255,255,0.2); border: 1px solid rgba(255,255,255,0.3); color: white; border-radius: 6px; cursor: pointer; font-size: 13px;">Fechar</button>
        </div>
        <style>
            @keyframes slideIn {
                from { transform: translateX(400px); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
        </style>
    `;
    
    // Remove existing notification if any
    const existingNotification = document.querySelector('[data-email-notification]');
    if (existingNotification) {
        existingNotification.remove();
    }
    
    // Add notification to body
    const notificationDiv = document.createElement('div');
    notificationDiv.innerHTML = notificationHtml;
    notificationDiv.setAttribute('data-email-notification', 'true');
    document.body.appendChild(notificationDiv);
    
    // Auto remove after 10 seconds
    setTimeout(() => {
        const notification = document.querySelector('[data-email-notification]');
        if (notification) {
            notification.remove();
        }
    }, 10000);
    
    console.log(`Notificação de email simulada para ${user.email}`);
}

// ============================================
// SEARCH SYSTEM
// ============================================

async function searchUsers(query) {
    console.log('Pesquisando usuários com query:', query);
    const users = await getUsers();
    console.log('Total de usuários encontrados:', users.length);
    console.log('Usuários:', users);
    const searchResults = document.getElementById('searchResults');
    
    if (!query.trim()) {
        searchResults.innerHTML = '<p style="padding: 20px; text-align: center; color: var(--text-secondary);">Digite um nome ou username para pesquisar</p>';
        searchModal.style.display = 'flex';
        return;
    }
    
    const lowerQuery = query.toLowerCase();
    const results = users.filter(user => 
        user.name.toLowerCase().includes(lowerQuery) || 
        user.username.toLowerCase().includes(lowerQuery) ||
        user.email.toLowerCase().includes(lowerQuery)
    );
    
    console.log('Resultados da pesquisa:', results);
    
    if (results.length === 0) {
        searchResults.innerHTML = '<p style="padding: 20px; text-align: center; color: var(--text-secondary);">Nenhum usuário encontrado</p>';
    } else {
        let html = '<div class="search-results-list">';
        results.forEach(user => {
            html += `
                <div class="search-result-item">
                    <div class="search-result-avatar">
                        <img src="${user.avatar}" alt="${user.name}">
                    </div>
                    <div class="search-result-info">
                        <div class="search-result-name">${user.name}</div>
                        <div class="search-result-username">${user.username}</div>
                    </div>
                    <div class="search-result-actions">
                        <button class="view-profile-btn" onclick="viewUserProfile(${user.id})">Ver Perfil</button>
                        <button class="message-btn" onclick="startConversation(${user.id})">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
        });
        html += '</div>';
        searchResults.innerHTML = html;
    }
    
    searchModal.style.display = 'flex';
}

function closeSearchModal() {
    searchModal.style.display = 'none';
    document.getElementById('searchInput').value = '';
}

async function viewUserProfile(userId) {
    const users = await getUsers();
    const user = users.find(u => u.id === userId);
    
    if (!user) return;
    
    const userProfileContent = document.getElementById('userProfileContent');
    const currentUser = getCurrentUser();
    const isFollowing = await window.isFollowing(currentUser.id, user.id);
    
    userProfileContent.innerHTML = `
        <div class="user-profile-header">
            <div class="user-profile-cover">
                <img src="${user.cover}" alt="Cover">
            </div>
            <div class="user-profile-avatar">
                <img src="${user.avatar}" alt="${user.name}">
            </div>
            <div class="user-profile-info">
                <h3>${user.name}</h3>
                <p>${user.username}</p>
                <p class="user-profile-bio">${user.bio || 'Sem bio'}</p>
                <div class="user-profile-stats">
                    <div class="stat-item">
                        <span class="stat-number">${user.posts}</span>
                        <span class="stat-label">Publicações</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${user.followers}</span>
                        <span class="stat-label">Seguidores</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">${user.following}</span>
                        <span class="stat-label">Seguindo</span>
                    </div>
                </div>
            </div>
        </div>
        <div class="user-profile-actions">
            ${user.id !== currentUser.id ? `
                <button class="follow-btn ${isFollowing ? 'following' : ''}" onclick="toggleFollowFromProfile(${user.id})">
                    ${isFollowing ? 'Deixar de Seguir' : 'Seguir'}
                </button>
                <button class="message-btn" onclick="startConversation(${user.id})">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2z"/>
                    </svg>
                    Mensagem
                </button>
            ` : '<p class="own-profile">Este é o seu perfil</p>'}
        </div>
    `;
    
    closeSearchModal();
    userProfileModal.style.display = 'flex';
}

function closeUserProfileModal() {
    userProfileModal.style.display = 'none';
}

async function toggleFollowFromProfile(userId) {
    const currentUser = getCurrentUser();
    const users = await getUsers();
    const targetUser = users.find(u => u.id === userId);
    
    if (!targetUser) return;
    
    const isFollowing = await window.isFollowing(currentUser.id, userId);
    
    try {
        if (isFollowing) {
            await unfollowUser(currentUser.id, userId);
            currentUser.following--;
            targetUser.followers--;
        } else {
            await followUser(currentUser.id, userId);
            currentUser.following++;
            targetUser.followers++;
        }
        
        // Update users in storage
        await window.updateUser(currentUser.id, currentUser);
        await window.updateUser(userId, targetUser);
        
        // Update UI
        updateProfileUI(currentUser);
        viewUserProfile(userId); // Refresh profile view
    } catch (error) {
        console.error('Erro ao seguir/deixar de seguir:', error);
        alert('Erro ao realizar ação');
    }
}

// ============================================
// ACCOUNT SETTINGS
// ============================================

async function openAccountSettings() {
    const user = getCurrentUser();
    if (!user) return;
    
    const users = await getUsers();
    console.log('Total de usuários cadastrados no sistema:', users.length);
    console.log('Todos os usuários:', users);
    
    document.getElementById('accountName').textContent = user.name;
    document.getElementById('accountUsername').textContent = user.username;
    document.getElementById('accountEmail').textContent = user.email;
    document.getElementById('accountPassword').textContent = user.password;
    document.getElementById('accountPassword').dataset.password = user.password;
    document.getElementById('accountId').textContent = user.id;
    document.getElementById('accountCreatedAt').textContent = new Date(user.created_at || user.createdAt).toLocaleString('pt-BR');
    
    accountSettingsModal.style.display = 'flex';
}

function closeAccountSettingsModal() {
    accountSettingsModal.style.display = 'none';
}

function togglePasswordVisibility() {
    const passwordElement = document.getElementById('accountPassword');
    const isBlurred = passwordElement.style.filter === 'blur(5px)';
    
    if (isBlurred) {
        passwordElement.style.filter = 'none';
        passwordElement.textContent = passwordElement.dataset.password;
    } else {
        passwordElement.style.filter = 'blur(5px)';
        passwordElement.textContent = '••••••••';
    }
}

function downloadAccountInfo() {
    const user = getCurrentUser();
    if (!user) return;
    
    const fileContent = `====================================
INFORMAÇÕES DA CONTA - JEJEZIN TV
====================================
Nome: ${user.name}
Username: ${user.username}
Email: ${user.email}
Senha: ${user.password}
ID: ${user.id}
Data de Criação: ${new Date(user.createdAt).toLocaleString('pt-BR')}
====================================`;

    const blob = new Blob([fileContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `conta_${user.username.replace('@', '')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

function deleteAccount() {
    if (!confirm('Tem certeza que deseja excluir sua conta? Esta ação não pode ser desfeita.')) {
        return;
    }
    
    if (!confirm('Tem certeza absoluta? Todos os seus dados serão perdidos permanentemente.')) {
        return;
    }
    
    const user = getCurrentUser();
    const users = getUsers();
    
    // Remove user from users array
    const updatedUsers = users.filter(u => u.id !== user.id);
    saveUsers(updatedUsers);
    
    // Clear session
   localStorage.removeItem(STORAGE_KEYS.SESSION);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    
    // Clear user-specific data
    localStorage.removeItem(STORAGE_KEYS.FOLLOWERS);
    localStorage.removeItem(STORAGE_KEYS.MESSAGES);
    localStorage.removeItem(STORAGE_KEYS.CONVERSATIONS);
    
    alert('Sua conta foi excluída com sucesso.');
    showLogin();
}

async function viewAllUsers() {
    const users = await getUsers();
    console.log('Total de usuários cadastrados:', users.length);
    console.log('Usuários:', users);
    
    let message = `Total de usuários cadastrados: ${users.length}\n\n`;
    
    if (users.length === 0) {
        message += 'Nenhum usuário cadastrado.';
    } else {
        users.forEach((user, index) => {
            message += `${index + 1}. ${user.name} (${user.username}) - ${user.email}\n`;
        });
    }
    
    alert(message);
}

// ============================================
// DEBUG FUNCTIONS
// ============================================

function loadDebugUsers() {
    const users = getUsers();
    const debugUsersList = document.getElementById('debugUsersList');
    
    if (!debugUsersList) return;
    
    if (users.length === 0) {
        debugUsersList.innerHTML = '<p style="color: #888;">Nenhum usuário cadastrado</p>';
        return;
    }
    
    let html = '<table style="width: 100%; border-collapse: collapse;">';
    html += '<tr style="background: #2a2a4e;"><th style="padding: 10px; text-align: left; border: 1px solid #444;">Nome</th><th style="padding: 10px; text-align: left; border: 1px solid #444;">Username</th><th style="padding: 10px; text-align: left; border: 1px solid #444;">Email</th><th style="padding: 10px; text-align: left; border: 1px solid #444;">Senha</th></tr>';
    
    users.forEach(user => {
        html += `<tr style="border: 1px solid #444;">`;
        html += `<td style="padding: 10px; border: 1px solid #444;">${user.name}</td>`;
        html += `<td style="padding: 10px; border: 1px solid #444;">${user.username}</td>`;
        html += `<td style="padding: 10px; border: 1px solid #444;">${user.email}</td>`;
        html += `<td style="padding: 10px; border: 1px solid #444; color: #00ff88;">${user.password}</td>`;
        html += `</tr>`;
    });
    
    html += '</table>';
    debugUsersList.innerHTML = html;
    
    console.log('Usuários carregados no debug:', users);
}

function clearAllUsers() {
    if (confirm('Tem certeza que deseja limpar todos os usuários?')) {
        localStorage.removeItem(STORAGE_KEYS.USERS);
        localStorage.removeItem(STORAGE_KEYS.SESSION);
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        loadDebugUsers();
        console.log('Todos os usuários foram limpos');
        alert('Todos os usuários foram removidos');
        showLogin();
    }
}

// ============================================
// INITIALIZE APP
// ============================================

document.addEventListener('DOMContentLoaded', initializeApp);


