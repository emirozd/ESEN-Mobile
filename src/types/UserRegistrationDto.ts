export interface UserRegistrationDto {

    email: string;
    password: string;
    name?: string;
    surname?: string;
    city?: string;
    town?: string;
    neighborhood?: string;
    device_token?: string; // C# tarafında device_token olarak bekleniyor
}
