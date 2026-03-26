export enum VerificationStatus {
    NOT_VERIFIED = 'NOT_VERIFIED',
    PENDING = 'PENDING',
    IN_REVIEW = 'IN_REVIEW',
    VERIFIED = 'VERIFIED',
    CERTIFIED = 'CERTIFIED',
    REJECTED = 'REJECTED'
}
export enum DocumentType {
    REGISTRATION = 'REGISTRATION',
    GST = 'GST',
    BANK = 'BANK',
    ID_PROOF = 'ID_PROOF'
}
export interface VerificationHistory {
    id: number;
    employerId: number;
    companyName: string;
    status: VerificationStatus;
    reviewedByName: string;
    reviewedAt: string;
    remarks: string;
}
