export type Profile = {
    id: string;
    email: string;
    username?: string;
    avatar_url?: string;
    updated_at?: string;
};

export type Post = {
    id: string;
    user_id: string;
    title: string;
    content: string;
    image_url: string | null;
    created_at: string;
    likes_count: number;
    profiles?: {
        email: string;
    };
};

export type Comment = {
    id: string;
    post_id: string;
    user_id: string;
    content: string;
    created_at: string;
    profiles?: {
        email: string;
    };
};

export type Like = {
    id: string;
    post_id: string;
    user_id: string;
    content?: string;
};

export interface Notification {
    id: string;
    receiver_id: string;
    sender_id: string;
    post_id: string;
    type: 'like' | 'comment';
    is_read: boolean;
    created_at: string;
    sender?: Profile;
}

export type Category = {
    id: string;
    name: string;
    slug: string;
    created_at?: string;
};

export type Tag = {
    id: string;
    name: string;
    slug: string;
    created_at?: string;
};
