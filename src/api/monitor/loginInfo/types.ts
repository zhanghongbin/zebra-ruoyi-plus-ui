export interface LoginInfoVO {
  id:  number;
  title: string;
  businessType: number;
  operName: string;
  status: number;
  operIp: string;
  createTime: string;
}

export interface LoginInfoQuery extends PageQuery {
  ipaddr: string;
  operName: string;
  status: number;
  sort: string;
  order: string;
}
