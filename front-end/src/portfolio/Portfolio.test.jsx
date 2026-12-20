import "@testing-library/jest-dom";
import React from 'react';
import {render,screen,fireEvent,waitFor} from '@testing-library/react';
import {Provider} from 'react-redux';
import {MemoryRouter} from 'react-router-dom';
import {configureStore} from '@reduxjs/toolkit';
import {projectReducer} from '../redux/Slices/projectSlice';
import {categoryReducer} from '../redux/Slices/categorySlice';
import Portfolio,{PortfolioProvider,PortfolioHeader,publicLogin,publicRegistration} from './Portfolio';
jest.mock('../redux/ApiCalls/projectApiCall',()=>({fetchAllProjects:()=>async dispatch=>{dispatch({type:'project/setProjects',payload:Array.from({length:25},(_,i)=>({_id:'p'+(i+1),title:i===0?'Test project':'Test project '+(i+1),description:'Test description',category:'web',techStack:['React']}))});return true}}));
jest.mock('../redux/ApiCalls/categoryApicall',()=>({fetchCategories:()=>async dispatch=>{dispatch({type:'category/setCategories',payload:[{_id:'web',title:'Web'},{_id:'plc',title:'PLC'}]});return true}}));
jest.mock('../redux/ApiCalls/messageApiCall',()=>({createMessage:()=>async()=>true}));
jest.mock('../redux/ApiCalls/authApiCall',()=>({logoutUser:()=>()=>{}}));
jest.mock('../utils/request',()=>({get:jest.fn()}));
beforeEach(()=>{localStorage.clear();window.scrollTo=jest.fn();Element.prototype.scrollIntoView=jest.fn()});
test('public portfolio language, theme, filters and contact form',async()=>{
 const store=configureStore({reducer:{project:projectReducer,category:categoryReducer,auth:()=>({user:null})}});
 render(<Provider store={store}><MemoryRouter><PortfolioProvider><PortfolioHeader/><Portfolio/></PortfolioProvider></MemoryRouter></Provider>);
 expect(publicLogin).toBe(false);expect(publicRegistration).toBe(false);
 expect(screen.queryByText('Anmelden')).toBeNull();
 await screen.findByText('Test project');
 fireEvent.click(screen.getByRole('button',{name:'PLC'}));
 expect(screen.getByText('Keine Projekte in dieser Kategorie vorhanden.')).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'Alle'}));
 expect(screen.getByText('Test project')).toBeTruthy();
 fireEvent.change(screen.getByRole('combobox'),{target:{value:'ar'}});
 expect(document.documentElement.dir).toBe('rtl');
 expect(screen.getByText('شادي الحمدو')).toBeTruthy();
 fireEvent.change(screen.getByRole('combobox'),{target:{value:'en'}});
 expect(document.documentElement.lang).toBe('en');
 fireEvent.click(screen.getByRole('button',{name:'Toggle color theme'}));
 expect(document.documentElement.dataset.theme).toBe('light');
 expect(localStorage.getItem('theme')).toBe('light');
 fireEvent.change(screen.getByLabelText('Name'),{target:{value:'Test Name'}});
 fireEvent.change(screen.getByLabelText('Email'),{target:{value:'test@example.com'}});
 fireEvent.change(screen.getByLabelText('Message'),{target:{value:'Test message'}});
 fireEvent.click(screen.getByRole('button',{name:'Send message'}));
 await waitFor(()=>expect(screen.getByText('Thank you! Your message has been sent.')).toBeTruthy());
});


test('25 projects remain rendered without an intersection and after a heading appears, in RTL',async()=>{
 const originalObserver=window.IntersectionObserver;
 const originalMedia=window.matchMedia;
 const observers=[];
 window.matchMedia=jest.fn(()=>({matches:false}));
 window.IntersectionObserver=jest.fn(function(cb,options){
  this.callback=cb;this.options=options;
  this.observe=jest.fn(el=>{this.target=el});
  this.disconnect=jest.fn();
  observers.push(this);
 });
 try{
  localStorage.setItem('portfolioLanguage','ar');
  const store=configureStore({reducer:{project:projectReducer,category:categoryReducer,auth:()=>({user:null})}});
  const {container,unmount}=render(<React.StrictMode><Provider store={store}><MemoryRouter><PortfolioProvider><PortfolioHeader/><Portfolio/></PortfolioProvider></MemoryRouter></Provider></React.StrictMode>);
  await screen.findByText('Test project 25');
  const section=container.querySelector('#projects');
  const heading=section.querySelector('.pf-section-heading');
  expect(document.documentElement.dir).toBe('rtl');
  expect(section.querySelectorAll('.pf-project-card')).toHaveLength(25);
  expect(section.querySelector('.pf-project-card')).toBeVisible();
  expect(section).not.toHaveClass('pf-reveal');
  expect(section).not.toHaveClass('pf-section-enter');
  const observer=observers.filter(o=>o.target===heading).at(-1);
  expect(observer).toBeDefined();
  expect(observer.options.threshold).toBe(0);
  observer.callback([{isIntersecting:false}]);
  expect(section.querySelector('.pf-project-card')).toBeVisible();
  observer.callback([{isIntersecting:true}]);
  expect(section).toHaveClass('pf-section-enter');
  expect(section.querySelectorAll('.pf-project-card')).toHaveLength(25);
  expect(section.querySelector('.pf-project-card:last-child')).toBeVisible();
  expect(observer.disconnect).toHaveBeenCalled();
  observer.callback([{isIntersecting:false}]);
  expect(section.querySelector('.pf-project-card')).toBeVisible();
  unmount();
 }finally{
  window.IntersectionObserver=originalObserver;
  window.matchMedia=originalMedia;
 }
});
