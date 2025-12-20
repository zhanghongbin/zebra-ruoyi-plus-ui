import request from '@/utils/request';
import { MessageSmsLogQuery, MessageSmsLogVO } from './types';
import { AxiosPromise } from 'axios';
// 查询公告列表
export function listLog(query: MessageSmsLogQuery): AxiosPromise<MessageSmsLogVO[]> {
  return request({
    url: '/message/sms/log/list',
    method: 'get',
    params: query
  });
}

export function getInfo(id: number): AxiosPromise<MessageSmsLogVO> {
  return request({
    url: '/message/sms/log/' + id,
    method: 'get'
  });
}

export function delLog(id: number | Array<number>) {
  return request({
    url: '/message/sms/log/' + id,
    method: 'delete'
  });
}
