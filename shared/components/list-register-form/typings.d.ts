import React from "react";

export interface IListRegisterFormProps{
    opened:boolean,
    setOpened:React.Dispatch<React.SetStateAction<boolean>>,
    title?:string,
    typeOf?:string

}
