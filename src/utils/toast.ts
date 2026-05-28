import toast from 'react-hot-toast';
import { JobServiceError } from '../services/jobService';

export function notifySuccess(message: string): void {
  toast.success(message);
}

export function notifyError(message: string): void {
  toast.error(message);
}

export function notifyJobActionError(error: unknown, fallback: string): void {
  const message = error instanceof JobServiceError ? error.message : fallback;
  notifyError(message);
}
