export const CONTACT_EMAIL = "felipems3004@gmail.com";

export const gmailComposeUrl = (email: string): string => {
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}`;
};
