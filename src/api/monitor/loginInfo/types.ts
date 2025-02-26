export interface LoginInfoVO {
  id:  number;
  title: string;
  businessType: number;
  nickName: string;
  status: number;
  operIp: string;
  createTime: string;
}

export interface LoginInfoQuery extends PageQuery {
  ipaddr: string;
  nickName: string;
  status: number;
  sort: string;
  order: string;
}
