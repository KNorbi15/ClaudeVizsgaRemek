// LIKE keresésnél a % és _ karakter jelentése "bármi", a \ pedig escape karakter.
// Ezeket levédjük, hogy a felhasználó által beírt szöveg szó szerint számítson.
function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

module.exports = { escapeLike };
