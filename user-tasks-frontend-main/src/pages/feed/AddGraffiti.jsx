import React, { useState, useEffect } from 'react';
import http from "../../http-common";
import { Navigate } from 'react-router-dom';
import { connect } from "react-redux";
import Graffiti from '../features/Graffiti';

export default function AddGraffiti(){
    return(
        <Graffiti />
    )
}

