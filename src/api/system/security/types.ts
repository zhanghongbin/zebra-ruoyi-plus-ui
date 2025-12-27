export interface SecurityConfigVO {
  cleaned: boolean;
  captchaExpirationTime: number;
  captchaCodeFlag: boolean;
  captchaRateLimiterTime: number;
  captchaRateLimiterCount: number;
  auditEnabled: boolean;
  maxRetryCount: number;
  lockTime: number;
  passwordComplexityEnabled: boolean;
  maxFileSize: number;
  fileDetectEnabled: boolean;
  passwordChangeIntervalTime: number;
}
