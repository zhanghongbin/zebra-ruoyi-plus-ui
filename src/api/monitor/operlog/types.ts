export interface OperLogQuery extends PageQuery {
  operIp: string;
  moduleName: string;
  nickName: string;
  businessType: number;
  status: number;
  sort: string;
  order: string;
}

export interface OperLogVO extends BaseEntity {
  id: string;
  title: string;
  businessType: number;
  nickName: string;
  moduleName: string;
  deptName: string;
  operIp: string;
  status: number;
  createTime: string;
}

export interface OperLogForm {
  title: string;
  businessType: number;
  nickName: string;
  moduleName: string;
  deptName: string;
  operIp: string;
  status: number;
  createTime: string;
}
