import { useState } from "react";
import { issueLicense, normalizeCode, validateLicense, type License, type Server, type Verdict } from "./licenseAuthority";

export type Action = "start" | "issue" | "validate" | "revoke";

export interface Moment {
    action: Action;
    time: Date;
    typedCode: string;
    server: Server;
    license: License | null;
    verdict: Verdict | null;
}

const createFirstMoment = (): Moment => ({
    action: "start",
    time: new Date(),
    typedCode: "",
    server: "porto-rp",
    license: null,
    verdict: null
});

export const useLicenseBench = () => {
    const [history, setHistory] = useState<Moment[]>(() => [createFirstMoment()]);
    const [cursor, setCursor] = useState(0);
    const moment = history[cursor];

    /* Acting from the past drops everything that came after it, so the timeline never forks. */
    const record = (changes: Partial<Moment> & { action: Action }) => {
        const next: Moment = {
            ...moment,
            verdict: null,
            time: new Date(),
            ...changes
        };
        setHistory([...history.slice(0, cursor + 1), next]);
        setCursor(cursor + 1);
    };

    const edit = (changes: Partial<Pick<Moment, "typedCode" | "server">>) => {
        setHistory(history.map((item, index) => (index === cursor ? { ...item, ...changes } : item)));
    };

    const issue = async () => {
        const license = await issueLicense(moment.server);
        record({
            action: "issue",
            license,
            typedCode: license.code
        });
    };

    const validate = async (): Promise<Verdict> => {
        const typedCode = normalizeCode(moment.typedCode);
        const verdict = await validateLicense(typedCode, moment.server, moment.license);
        record({
            action: "validate",
            typedCode,
            verdict
        });
        return verdict;
    };

    const revoke = () => {
        if (!moment.license) {
            return;
        }
        record({
            action: "revoke",
            license: {
                ...moment.license,
                isRevoked: true
            }
        });
    };

    return {
        history,
        cursor,
        moment,
        travelTo: setCursor,
        edit,
        issue,
        validate,
        revoke
    };
};
