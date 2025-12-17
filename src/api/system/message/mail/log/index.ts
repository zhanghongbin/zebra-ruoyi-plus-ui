import request from '@/utils/request';
import { MessageMailLogQuery, MessageMailLogVO } from './types';
import { AxiosPromise } from 'axios';
// 查询公告列表
export function listLog(query: MessageMailLogQuery): AxiosPromise<MessageMailLogVO[]> {
  return request({
    url: '/message/mail/log/list',
    method: 'get',
    params: query
  });
}

export function getInfo(id: number): AxiosPromise<MessageMailLogVO> {
  return request({
    url: '/message/mail/log/' + id,
    method: 'get'
  });
}

export function delLog(id: number | Array<number>) {
  return request({
    url: '/message/mail/log/' + id,
    method: 'delete'
  });
}
