export const SERVERS = ["porto-rp", "laguna-rp"] as const;

export type Server = (typeof SERVERS)[number];
export type CheckId = "signature" | "registry" | "server" | "status";

export interface License {
    code: string;
    server: Server;
    isRevoked: boolean;
}

export interface Check {
    id: CheckId;
    passed: boolean;
}

export interface Verdict {
    allowed: boolean;
    server: Server;
    checks: Check[];
}

/* Leaves out 0, O, 1 and I, which people mix up when they type a code by hand. */
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";
const GROUP_SIZE = 4;
const SIGNATURE_LENGTH = 8;

let secretKey: Promise<CryptoKey> | undefined;

const getSecretKey = (): Promise<CryptoKey> => {
    secretKey ??= crypto.subtle.generateKey(
        {
            name: "HMAC",
            hash: "SHA-256"
        },
        false,
        ["sign"],
    );
    return secretKey;
};

const toLetters = (bytes: Uint8Array): string => Array.from(bytes, (byte) => ALPHABET[byte % ALPHABET.length]).join("");

const sign = async (payload: string): Promise<string> => {
    const digest = await crypto.subtle.sign("HMAC", await getSecretKey(), new TextEncoder().encode(payload));
    return toLetters(new Uint8Array(digest).slice(0, SIGNATURE_LENGTH));
};

export const normalizeCode = (code: string): string => code.trim().toUpperCase();

export const issueLicense = async (server: Server): Promise<License> => {
    const payload = toLetters(crypto.getRandomValues(new Uint8Array(GROUP_SIZE)));
    const signature = await sign(payload);
    return {
        code: `DK-${payload}-${signature.slice(0, GROUP_SIZE)}-${signature.slice(GROUP_SIZE)}`,
        server,
        isRevoked: false
    };
};

const hasValidSignature = async (code: string): Promise<boolean> => {
    const match = /^DK-(\w{4})-(\w{4})-(\w{4})$/.exec(code);
    if (!match) {
        return false;
    }
    const [, payload, first, second] = match;
    return (await sign(payload)) === first + second;
};

/* Stops at the first failed check, the way a real request would. */
export const validateLicense = async (code: string, server: Server, registered: License | null): Promise<Verdict> => {
    const rules: [CheckId, () => boolean | Promise<boolean>][] = [
        ["signature", () => hasValidSignature(code)],
        ["registry", () => registered?.code === code],
        ["server", () => registered?.server === server],
        ["status", () => registered?.isRevoked === false],
    ];

    const checks: Check[] = [];
    for (const [id, test] of rules) {
        const passed = await test();
        checks.push({
            id,
            passed
        });
        if (!passed) {
            break;
        }
    }

    return {
        allowed: checks.every((check) => check.passed),
        server,
        checks
    };
};
