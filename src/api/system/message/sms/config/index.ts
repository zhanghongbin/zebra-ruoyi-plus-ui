import request from '@/utils/request';
import { MessageSmsConfigQuery, MessageSmsConfigVO, MessageSmsConfigForm } from './types';
import { AxiosPromise } from 'axios';
// 查询公告列表
export function listConfig(query: MessageSmsConfigQuery): AxiosPromise<MessageSmsConfigVO[]> {
  return request({
    url: '/message/sms/config/list',
    method: 'get',
    params: query
  });
}

export function getInfo(id: number): AxiosPromise<MessageSmsConfigVO> {
  return request({
    url: '/message/sms/config/' + id,
    method: 'get'
  });
}

export function addConfig(data: MessageSmsConfigForm) {
  return request({
    url: '/message/sms/config/',
    method: 'post',
    data: data
  });
}

export function updateConfig(data: MessageSmsConfigForm) {
  return request({
    url: '/message/sms/config',
    method: 'put',
    data: data
  });
}

export function delConfig(id: number | Array<number>) {
  return request({
    url: '/message/sms/config/' + id,
    method: 'delete'
  });
}
