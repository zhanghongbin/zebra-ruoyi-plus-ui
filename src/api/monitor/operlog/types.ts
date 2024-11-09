export interface OperLogQuery extends PageQuery {
  operIp: string;
  module: string;
  operName: string;
  businessType: number;
  status: number;
  sort: string;
  order: string;
}

export interface OperLogVO extends BaseEntity {

  title: string;
  businessType: number;
  operatorType: number;
  operName: string;
  module: string;
  deptName: string;
  operIp: string;
  status: number;
  createTime: string;
}

export interface OperLogForm {
  title: string;
  businessType: number;
  operatorType: number;
  operName: string;
  module: string;
  deptName: string;
  operIp: string;
  status: number;
  createTime: string;
}
