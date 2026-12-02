export interface ParamsLogin {
    email: string;
    password: string;
}

export interface ParamsRegister {
    email: string;
    password: string;
}

export interface ParamsVerifyEmail {
    token: string;
}

export interface ParamsForgotPassword {
    email: string;
}

export interface ParamsResetPassword {
    token: string;
    password: string;
}

export interface ResultMessage {
    message: string;
}

export interface User {
    id: number;
    username: string;
    email: string;
    is_admin?: boolean;
    created_at?: string;
    last_login?: string;
}
