import request from '@/utils/request';
import { MessageMailTemplateQuery, MessageMailTemplateVO, MessageMailTemplateForm, MessageMailSendForm } from './types';
import { AxiosPromise } from 'axios';
// 查询公告列表
export function listTemplate(query: MessageMailTemplateQuery): AxiosPromise<MessageMailTemplateVO[]> {
  return request({
    url: '/message/mail/template/list',
    method: 'get',
    params: query
  });
}

export function getInfo(id: number): AxiosPromise<MessageMailTemplateVO> {
  return request({
    url: '/message/mail/template/' + id,
    method: 'get'
  });
}

export function addTemplate(data: MessageMailTemplateForm) {
  return request({
    url: '/message/mail/template/',
    method: 'post',
    data: data
  });
}

export function updateTemplate(data: MessageMailTemplateForm) {
  return request({
    url: '/message/mail/template',
    method: 'put',
    data: data
  });
}

export function delTemplate(id: number | Array<number>) {
  return request({
    url: '/message/mail/template/' + id,
    method: 'delete'
  });
}

export function changeStatus(data: MessageMailTemplateForm) {
  return request({
    url: '/message/mail/template/changeStatus',
    method: 'put',
    data: data
  });
}

export function send(data: MessageMailSendForm) {
  return request({
    url: '/message/mail/template/send',
    method: 'post',
    data: data
  });
}
