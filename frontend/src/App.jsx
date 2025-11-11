import React from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.css';
import Header from './layout/Header';
import Feed from './pages/feed/Feed';
import UserImages from './pages/feed/UserImages';
import AddImage from './pages/feed/AddImage';
import ImageData from './pages/feed/ImageData';

import ListCollections from './pages/collection/MyCollection'; // список коллекций
import NewCollection from './pages/collection/NewCollection';
import CollectionImages from './pages/collection/CollectionImages'; // отдельный компонент изображений коллекции

import Login from "./pages/authorization/Login";
import Register from "./pages/authorization/Register";
import Profile from "./pages/authorization/Profile";
import Hero from './pages/collection/Hero';
import Graffiti from './pages/features/Graffiti';
import AddChoice from './pages/components/AddChoice';
import AddGraffiti from './pages/feed/AddGraffiti';
import { connect } from "react-redux";

class App extends React.Component {
    render() {
        return (
            <div>
                <BrowserRouter>
                    <Header />
                    <Routes>
                        {/* Страницы */}
                        <Route path='/Feed' element={<Feed />} />
                        <Route path='/myImages' element={<UserImages />} />
                        <Route path='/addImage' element={<AddImage />} />
                        <Route path='/image/:id' element={<ImageData />} />

                        {/* Коллекции */}
                        <Route path="/collections" element={<ListCollections />} />
                        <Route path='/newCollection' element={<NewCollection />} />
                        <Route path='/collections/:id' element={<CollectionImages />} />

                        {/* Авторизация */}
                        <Route path="/login" element={<Login />} />
                        <Route path="/register" element={<Register />} />
                        <Route path="/profile" element={<Profile />} />

                        {/* Дополнительно */}
                        <Route path="/index" element={<Hero />} />
                        <Route path='/addChoice' element={<AddChoice />} />
                        <Route path='/addGraffiti' element={<AddGraffiti />} />
                    </Routes>
                </BrowserRouter>
            </div>
        );
    }
}

// Redux: передаём user к компонентам
function mapStateToProps(state) {
    const { user } = state.auth;
    return { user };
}

export default connect(mapStateToProps)(App);
