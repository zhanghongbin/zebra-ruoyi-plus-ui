import request from '@/utils/request';
import { MessageMailConfigQuery, MessageMailConfigVO, MessageMailConfigForm } from './types';
import { AxiosPromise } from 'axios';
// 查询公告列表
export function listMail(query: MessageMailConfigQuery): AxiosPromise<MessageMailConfigVO[]> {
  return request({
    url: '/message/mail/config/list',
    method: 'get',
    params: query
  });
}

export function getInfo(id: number): AxiosPromise<MessageMailConfigVO> {
  return request({
    url: '/message/mail/config/' + id,
    method: 'get'
  });
}

export function addMail(data: MessageMailConfigForm) {
  return request({
    url: '/message/mail/config/',
    method: 'post',
    data: data
  });
}

export function updateMail(data: MessageMailConfigForm) {
  return request({
    url: '/message/mail/config',
    method: 'put',
    data: data
  });
}

export function delMail(id: number | Array<number>) {
  return request({
    url: '/message/mail/config/' + id,
    method: 'delete'
  });
}
