import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MyProfile, PhotoItem, SendVerificationResponse, UpdateMyProfileRequest } from '../models/my-profile.models';

@Injectable({ providedIn: 'root' })
export class MyProfileService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/my-profile`;

  getMyProfile(): Observable<MyProfile> {
    return this.http.get<MyProfile>(this.baseUrl);
  }

  updateMyProfile(request: UpdateMyProfileRequest): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(this.baseUrl, request);
  }

  updatePrivacy(isHidden: boolean, isContactVisible: boolean): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/privacy`, { isHidden, isContactVisible });
  }

  updatePhotoPassword(photoPassword: string): Observable<{ message: string }> {
    return this.http.put<{ message: string }>(`${this.baseUrl}/photo-password`, { photoPassword });
  }

  uploadPhoto(file: File): Observable<PhotoItem> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<PhotoItem>(`${this.baseUrl}/photos`, formData);
  }

  deletePhoto(fileName: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/photos/${encodeURIComponent(fileName)}`);
  }

  deleteProfile(): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(this.baseUrl);
  }

  sendEmailVerification(slot: 1 | 2): Observable<SendVerificationResponse> {
    return this.http.post<SendVerificationResponse>(`${this.baseUrl}/verify/email/send`, { slot });
  }

  confirmEmailVerification(profileId: string, slot: number, code: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/verify/email/confirm`, { profileId, slot, code });
  }

  sendMobileOtp(slot: 1 | 2): Observable<SendVerificationResponse> {
    return this.http.post<SendVerificationResponse>(`${this.baseUrl}/verify/mobile/send`, { slot });
  }

  confirmMobileOtp(slot: 1 | 2, otp: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/verify/mobile/confirm`, { slot, otp });
  }
}
