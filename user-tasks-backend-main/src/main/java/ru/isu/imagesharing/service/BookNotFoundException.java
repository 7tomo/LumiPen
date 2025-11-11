
package ru.isu.imagesharing.service;


public class BookNotFoundException extends RuntimeException{
    public BookNotFoundException(String message) {
        super(message);
    }       
}
