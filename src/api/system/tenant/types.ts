export interface TenantVO extends BaseEntity {
  id: number | string;
  tenantCode: number | string;
  username: string;
  contactUserName: string;
  contactPhone: string;
  companyName: string;
  licenseNumber: string;
  address: string;
  domain: string;
  intro: string;
  remark: string;
  status: number;
}

export interface TenantQuery extends PageQuery {
  id: string | number;
  contactUserName: string;
  contactPhone: string;
  companyName: string;
}

export interface TenantForm {
  id: number | string | undefined;
  tenantCode: number | string | undefined;
  username: string;
  password: string;
  contactUserName: string;
  contactPhone: string;
  companyName: string;
  licenseNumber: string;
  domain: string;
  address: string;
  intro: string;
  remark: string;
  status: number;
  menuIds:string;
}
