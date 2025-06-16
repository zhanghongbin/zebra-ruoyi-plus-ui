import request from '@/utils/request';
import { AuditLogVO, AuditLogQuery } from './types';
import { AxiosPromise } from 'axios';

// 查询登录日志列表
export function list(query: AuditLogQuery): AxiosPromise<AuditLogVO[]> {
  return request({
    url: '/system/auditlog/list',
    method: 'get',
    params: query
  });
}